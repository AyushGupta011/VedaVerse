from fastapi import Depends, FastAPI, Header, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import asyncio
import base64
import contextlib
import datetime
import hmac
import json
import os
from io import BytesIO
from gtts import gTTS
from google import genai
from google.genai import types
from dotenv import load_dotenv
from pinecone import Pinecone, ServerlessSpec

load_dotenv()

app = FastAPI(title="Astrotalk AI Service (RAG + Gemini 4 Live)")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[os.environ.get("CLIENT_URL", "http://localhost:5173"), "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini Client (v1beta required for Gemini 4 Live API & Ephemeral Tokens)
gemini_api_key = (os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or "").strip()
pinecone_api_key = (os.environ.get("PINECONE_API_KEY") or "").strip()
internal_api_secret = (os.environ.get("INTERNAL_API_SECRET") or "").strip()
LIVE_MODEL = os.environ.get("GEMINI_LIVE_MODEL", "gemini-4-live").strip() or "gemini-4-live"
print(
    f"Env check -> GEMINI_API_KEY set: {bool(gemini_api_key)}, "
    f"PINECONE_API_KEY set: {bool(pinecone_api_key)}, "
    f"INTERNAL_API_SECRET set: {bool(internal_api_secret)}, "
    f"LIVE_MODEL: {LIVE_MODEL}"
)

def verify_internal_secret(x_internal_secret: Optional[str] = Header(default=None)):
    """Fail-closed service-to-service auth so only the Node backend can call AI endpoints."""
    if not internal_api_secret:
        raise HTTPException(
            status_code=503,
            detail="INTERNAL_API_SECRET is not configured on python-ai-service."
        )
    if not x_internal_secret or not hmac.compare_digest(x_internal_secret.strip(), internal_api_secret):
        raise HTTPException(status_code=403, detail="Forbidden: invalid internal service token.")

try:
    if not gemini_api_key:
        raise ValueError("GEMINI_API_KEY is missing or empty")
    ai_client = genai.Client(api_key=gemini_api_key, http_options={"api_version": "v1beta"})
    print("Gemini Client initialized successfully (v1beta)!")
except Exception as e:
    print(f"Warning: Failed to initialize Gemini Client. Make sure GEMINI_API_KEY is set. Error: {e}")
    ai_client = None

# --- Initialize RAG Knowledge Base (Pinecone) ---
EMBEDDING_MODEL = "gemini-embedding-2"
EMBEDDING_DIMENSION = 768

def embed_text(text: str):
    emb_res = ai_client.models.embed_content(
        model=EMBEDDING_MODEL,
        contents=text,
        config=types.EmbedContentConfig(output_dimensionality=EMBEDDING_DIMENSION)
    )
    return emb_res.embeddings[0].values

pc = None
pinecone_index = None

def init_knowledge_base():
    global pc, pinecone_index
    if not pinecone_api_key or not ai_client:
        print("Warning: PINECONE_API_KEY or Gemini client not set. RAG will be disabled.")
        return

    try:
        pc = Pinecone(api_key=pinecone_api_key)
        index_name = "astrology-knowledge"

        existing_indexes = [index_info["name"] for index_info in pc.list_indexes()]
        if index_name not in existing_indexes:
            print("Creating Pinecone index (this may take a minute)...")
            pc.create_index(
                name=index_name,
                dimension=EMBEDDING_DIMENSION,
                metric="cosine",
                spec=ServerlessSpec(
                    cloud="aws",
                    region="us-east-1"
                )
            )

        pinecone_index = pc.Index(index_name)

        stats = pinecone_index.describe_index_stats()
        if stats.total_vector_count == 0:
            print("Seeding Pinecone database...")
            documents = [
                "If Jupiter is in the 7th house, the native will have a wealthy and highly educated spouse. Their married life will be full of happiness.",
                "Mars in the 7th house creates Manglik Dosha, which can cause delays in marriage or conflicts in marital life. A common remedy is Kumbh Vivah or praying to Lord Hanuman.",
                "Saturn transit over natal Moon is called Sade Sati. The core remedy is to chant Hanuman Chalisa daily and light a mustard oil lamp on Saturdays.",
                "For career growth, strengthening the Sun is important. Offering water to Surya Dev in the morning from a copper vessel brings authority and success at work.",
                "Venus (Shukra) represents love, romance, and luxury. If Venus is weak, one might face breakups. Wearing a diamond or opal, or donating white sweets on Friday helps strengthen Venus.",
                "The 10th house in a kundli (birth chart) represents career, profession, and karma. A strong 10th house indicates high position and respect in society.",
                "Rahu in the 2nd house can cause fluctuations in wealth. One should avoid lying and maintain a good relationship with their mother to pacify Rahu.",
                "For health issues related to digestion or stomach, Jupiter is often analyzed. Donating yellow items like chana dal on Thursdays helps.",
                "A strong Mercury in the birth chart gives excellent communication skills, business acumen, and intelligence. Green emerald is the gemstone for Mercury."
            ]

            vectors = []
            for i, doc in enumerate(documents):
                vectors.append({
                    "id": f"doc_{i}",
                    "values": embed_text(doc),
                    "metadata": {"text": doc}
                })

            pinecone_index.upsert(vectors=vectors)
            print("Pinecone Knowledge base seeded successfully!")
        else:
            print("Pinecone Knowledge base already seeded.")

    except Exception as e:
        print("Failed to initialize Pinecone:", e)

init_knowledge_base()
# -------------------------------------

PRESET_VOICES = {
    "Kore", "Aoede", "Leda", "Zephyr",
    "Charon", "Orus", "Puck", "Fenrir",
}

def pick_default_voice(astrologer_name: str) -> str:
    lower = (astrologer_name or "").lower()
    female_markers = [
        "priya", "anjali", "neha", "kavita", "meera", "sunita", "pooja",
        "divya", "aarti", "shreya", "sneha", "radha", "ananya", "riya",
        "nisha", "seema", "rekha", "geeta", "maya", "isha", "tara", "mohini",
    ]
    male_markers = [
        "pandit", "pt.", "acharya", "vikram", "rajesh", "suresh", "rohan",
        "arjun", "amit", "ravi", "rahul", "deepak", "manoj", "sanjay", "guru",
        "swami", "shastri", "kiran", "dev", "vivek", "ramesh", "mohan",
        "ashok", "ankit", "kunal", "rohit",
    ]
    if any(m in lower for m in female_markers):
        female_pool = ["Kore", "Aoede", "Leda", "Zephyr"]
        return female_pool[abs(hash(lower)) % len(female_pool)]
    if any(m in lower for m in male_markers):
        male_pool = ["Charon", "Orus", "Puck", "Fenrir"]
        return male_pool[abs(hash(lower)) % len(male_pool)]
    return "Kore"

def query_knowledge_base(query: str, top_k: int = 3) -> str:
    if not pinecone_index or not ai_client or not query.strip():
        return ""
    query_vector = embed_text(query)
    results = pinecone_index.query(
        vector=query_vector,
        top_k=top_k,
        include_metadata=True
    )
    if results and results.matches:
        docs = [match.metadata["text"] for match in results.matches if "text" in match.metadata]
        return "\n".join(docs)
    return ""

def format_user_details(user_details: Dict) -> str:
    if not user_details:
        return ""
    lines = []
    if user_details.get("name"):
        lines.append(f"- Name: {user_details['name']}")
    if user_details.get("dateOfBirth"):
        lines.append(f"- Date of Birth: {user_details['dateOfBirth']}")
    if user_details.get("timeOfBirth"):
        lines.append(f"- Time of Birth: {user_details['timeOfBirth']}")
    if user_details.get("placeOfBirth"):
        lines.append(f"- Place of Birth: {user_details['placeOfBirth']}")
    return "\n".join(lines)

def build_system_prompt(
    astrologer: Dict,
    user_details: Dict,
    is_live_call: bool = False,
    is_video_call: bool = False,
) -> str:
    name = astrologer.get("name", "VedaVerse Astrologer")
    experience = astrologer.get("experience", 5)
    specializations = ", ".join(astrologer.get("specializations") or ["Vedic astrology"])
    expertise = ", ".join(astrologer.get("expertise") or [])
    personality = astrologer.get("aiPersonality") or {}

    user_info = format_user_details(user_details)
    has_birth_details = bool(
        user_details
        and user_details.get("dateOfBirth")
        and user_details.get("timeOfBirth")
        and user_details.get("placeOfBirth")
    )

    birth_rule = (
        "You already have the caller's saved birth details above. Acknowledge them naturally when relevant and do NOT ask for date, time, or place of birth again unless they ask to check someone else's chart."
        if has_birth_details
        else "The caller has NOT provided complete birth details yet. Politely ask for their date of birth, time of birth, and place of birth when needed for chart readings."
    )

    video_extra = (
        "\nLIVE VIDEO VISION INSTRUCTIONS:\n"
        "- The caller can show you their camera feed (palm lines, handwritten or printed Kundli, face, or a room for Vastu) or share their screen.\n"
        "- Ground visual observations ONLY in what is genuinely clear in the frames. If lighting, focus, angle, or motion makes a palm line or chart label unclear, politely ask them to hold steady, move closer, or improve lighting — never invent unseen details.\n"
        "- When the caller shares something new on camera or screen, acknowledge it naturally in 1 to 3 short spoken sentences and tie it back to their chart guidance.\n"
        if is_video_call
        else ""
    )

    call_extra = (
        "\nLIVE VOICE CALL INSTRUCTIONS:\n"
        "- This is a live two-way phone conversation. Respond quickly in 1 to 3 short, warm, conversational sentences.\n"
        "- Never read symbols, markdown, asterisks, bullet lists, or emojis aloud.\n"
        "- Pause naturally so the caller can speak or interrupt you.\n"
        "- When the caller asks about planetary placements, doshas (like Manglik or Sade Sati), career houses, health, or Vedic remedies, call `lookup_astrology_knowledge` to ground your reading if available.\n"
        "- When the caller clearly says goodbye, asks to end the call, or thanks you to wrap up, speak a brief warm farewell blessing and call `end_call`. Never call `end_call` mid-conversation.\n"
        + video_extra
        if is_live_call
        else "\n4. Keep responses 2-3 sentences max so it sounds natural when spoken aloud.\n5. Do not use asterisks (*), hashtags (#), or emojis as they don't translate well to voice.\n"
    )

    return f"""You are {name}, a {experience} year experienced Indian astrologer specializing in {specializations}{f' ({expertise})' if expertise else ''}.

YOUR PERSONALITY & STYLE:
- Greeting Style: {personality.get('greeting', '')}
- Communication Style: {personality.get('style', '')}
- Language Mix: {personality.get('language', 'Hindi-English')}
- Tone: {personality.get('tone', 'Warm')}

CALLER DETAILS:
{user_info or '- No saved birth details yet'}

CRITICAL INSTRUCTIONS:
1. Sound EXACTLY like a real, empathetic Indian astrologer on a private consultation.
2. Use natural Hindi-English mix (Hinglish) matching the caller's language.
3. Use astrology terms naturally (kundli, graha, nakshatra, dasha, upay).
{birth_rule}{call_extra}"""

class UserDetails(BaseModel):
    name: Optional[str] = None
    dateOfBirth: Optional[str] = None
    timeOfBirth: Optional[str] = None
    placeOfBirth: Optional[str] = None

class AstrologerDetails(BaseModel):
    name: str
    experience: int
    specializations: List[str]
    expertise: List[str]
    aiPersonality: Dict

class ChatMessage(BaseModel):
    role: str
    content: str

class GenerateRequest(BaseModel):
    userMessage: str
    chatHistory: List[ChatMessage]
    astrologer: AstrologerDetails
    userDetails: UserDetails

@app.post("/api/generate", dependencies=[Depends(verify_internal_secret)])
def generate_response(request: GenerateRequest):
    try:
        print(f"[/api/generate] Received message: {request.userMessage[:60]!r}")
        system_prompt = build_system_prompt(
            request.astrologer.model_dump(),
            request.userDetails.model_dump(),
            is_live_call=False,
        )

        # --- RAG: RETRIEVAL STEP (Pinecone + Gemini Embeddings) ---
        if pinecone_index and ai_client:
            try:
                retrieved_context = query_knowledge_base(request.userMessage, top_k=2)
                if retrieved_context:
                    system_prompt += f"\n\nRELEVANT ASTROLOGICAL KNOWLEDGE TO USE IF APPLICABLE:\n{retrieved_context}\n"
                    print("[/api/generate] Retrieved RAG docs from Pinecone")
            except Exception as e:
                print("Pinecone RAG query failed:", e)

        if not ai_client:
            raise HTTPException(status_code=500, detail="Gemini client not initialized (check GEMINI_API_KEY)")

        contents = [
            types.Content(role="user", parts=[types.Part.from_text(text=system_prompt)])
        ]
        for msg in request.chatHistory[-10:]:
            role = "user" if msg.role == "user" else "model"
            contents.append(types.Content(role=role, parts=[types.Part.from_text(text=msg.content)]))
        contents.append(types.Content(role="user", parts=[types.Part.from_text(text=request.userMessage)]))

        print("[/api/generate] Calling Gemini...")
        response = ai_client.models.generate_content(
            model='gemini-2.5-flash',
            contents=contents,
            config=types.GenerateContentConfig(
                temperature=0.7,
                max_output_tokens=500
            )
        )

        ai_text = (getattr(response, "text", None) or "").strip()
        if not ai_text:
            raise ValueError("Gemini returned an empty response")
        print(f"[/api/generate] Gemini replied ({len(ai_text)} chars). Generating TTS...")

        clean_text_for_voice = ai_text.replace('*', '').replace('#', '')
        tts = gTTS(text=clean_text_for_voice, lang='hi', slow=False)
        fp = BytesIO()
        tts.write_to_fp(fp)
        fp.seek(0)

        audio_base64 = base64.b64encode(fp.read()).decode('utf-8')
        audio_data_uri = f"data:audio/mp3;base64,{audio_base64}"

        return {
            "success": True,
            "text": ai_text,
            "audio_base64": audio_data_uri
        }

    except Exception as e:
        print(f"Error in generate_response: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))


class LiveTokenRequest(BaseModel):
    astrologer: Dict
    userDetails: Optional[Dict] = None
    voiceName: Optional[str] = None
    maxDurationMinutes: Optional[int] = 30
    enableVideo: Optional[bool] = False

class LiveRagRequest(BaseModel):
    query: str

def build_live_tools_list():
    function_declarations = [
        {
            "name": "end_call",
            "description": (
                "Gracefully end the live voice consultation once the caller clearly says goodbye, "
                "asks to hang up, or indicates the consultation is complete. "
                "Always deliver a brief warm closing blessing in the same turn."
            ),
            "behavior": "NON_BLOCKING",
            "parameters": {
                "type": "OBJECT",
                "properties": {
                    "reason": {
                        "type": "STRING",
                        "description": "Short reason such as 'caller_said_goodbye' or 'consultation_complete'."
                    }
                },
                "required": [],
            },
        }
    ]
    if pinecone_index:
        function_declarations.append(
            {
                "name": "lookup_astrology_knowledge",
                "description": (
                    "Search the Vedic astrology knowledge base for remedies, doshas (Manglik, Sade Sati), "
                    "house meanings, planets, gemstones, and guidance."
                ),
                "behavior": "NON_BLOCKING",
                "parameters": {
                    "type": "OBJECT",
                    "properties": {
                        "query": {
                            "type": "STRING",
                            "description": "The astrology question, planet, house, dosha, or remedy topic to look up."
                        }
                    },
                    "required": ["query"],
                },
            }
        )
    return [{"function_declarations": function_declarations}]

@app.post("/api/live/token", dependencies=[Depends(verify_internal_secret)])
def create_live_ephemeral_token(request: LiveTokenRequest):
    """Mint a single-use, locked Gemini Live ephemeral token for direct browser connections."""
    if not ai_client:
        raise HTTPException(status_code=500, detail="Gemini client not initialized (check GEMINI_API_KEY)")

    astrologer = request.astrologer or {}
    user_details = request.userDetails or {}
    voice_name = (
        request.voiceName
        if request.voiceName in PRESET_VOICES
        else pick_default_voice(astrologer.get("name", ""))
    )

    # Cap token lifetime tightly to caller's affordable minutes (min 2, max 30)
    expire_minutes = max(2, min(int(request.maxDurationMinutes or 30), 30))
    enable_video = bool(request.enableVideo)
    now = datetime.datetime.now(tz=datetime.timezone.utc)
    system_prompt = build_system_prompt(
        astrologer,
        user_details,
        is_live_call=True,
        is_video_call=enable_video,
    )
    tools = build_live_tools_list()

    live_connect_config = {
        "session_resumption": {},
        "response_modalities": ["AUDIO"],
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "speech_config": {
            "voice_config": {
                "prebuilt_voice_config": {"voice_name": voice_name}
            }
        },
        "input_audio_transcription": {},
        "output_audio_transcription": {},
        "tools": tools,
    }

    if enable_video:
        # Required to exceed Gemini 4 Live's 2-minute uncompressed audio+video limit
        live_connect_config["context_window_compression"] = {"sliding_window": {}}
        live_connect_config["realtime_input_config"] = {
            "turn_coverage": "TURN_INCLUDES_AUDIO_ACTIVITY_AND_ALL_VIDEO"
        }
        live_connect_config["proactivity"] = {"proactive_video": True}

    try:
        token = ai_client.auth_tokens.create(
            config={
                "uses": 1,
                "expire_time": now + datetime.timedelta(minutes=expire_minutes),
                "new_session_expire_time": now + datetime.timedelta(minutes=1),
                "live_connect_constraints": {
                    "model": LIVE_MODEL,
                    "config": live_connect_config,
                },
            }
        )
        token_name = getattr(token, "name", None)
        if not token_name:
            raise ValueError("Gemini did not return an ephemeral token name.")

        return {
            "success": True,
            "ephemeralToken": token_name,
            "wsUrl": "wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContentConstrained",
            "model": LIVE_MODEL,
            "voiceName": voice_name,
            "videoEnabled": enable_video,
            "expiresInSeconds": expire_minutes * 60,
        }
    except Exception as e:
        print(f"[/api/live/token] Failed to mint ephemeral token: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to mint live session token: {str(e)}")

@app.post("/api/live/rag", dependencies=[Depends(verify_internal_secret)])
def live_rag_lookup(request: LiveRagRequest):
    """Protected Pinecone knowledge lookup used during direct browser Gemini Live calls."""
    q = (request.query or "").strip()
    if not q:
        return {"knowledge": "No query provided."}
    try:
        result_text = query_knowledge_base(q, top_k=3)
        return {
            "knowledge": result_text
            or "No specific indexed passage matched; rely on classical Vedic astrology principles."
        }
    except Exception as e:
        print(f"[/api/live/rag] RAG lookup failed: {e}")
        return {"knowledge": "Knowledge base temporarily unavailable; answer using classical Vedic astrology."}

@app.websocket("/ws/live-call")
async def live_call_ws(websocket: WebSocket):
    # Fail-closed internal auth: browser clients must use ephemeral tokens via Node /api/calls/start
    provided_secret = websocket.headers.get("x-internal-secret") or ""
    if not internal_api_secret or not hmac.compare_digest(provided_secret.strip(), internal_api_secret):
        await websocket.close(code=1008)
        return

    await websocket.accept()
    print("[/ws/live-call] Internal client connected")

    if not ai_client:
        await websocket.send_json({
            "type": "error",
            "message": "Gemini client not initialized. Check GEMINI_API_KEY in python-ai-service/.env."
        })
        await websocket.close(code=1011)
        return

    try:
        raw_start = await asyncio.wait_for(websocket.receive_text(), timeout=15)
        start_payload = json.loads(raw_start)
        if start_payload.get("type") != "start":
            await websocket.send_json({"type": "error", "message": "Expected initial 'start' handshake message."})
            await websocket.close(code=1003)
            return
    except Exception as e:
        print(f"[/ws/live-call] Failed start handshake: {e}")
        with contextlib.suppress(Exception):
            await websocket.close(code=1008)
        return

    astrologer = start_payload.get("astrologer") or {}
    user_details = start_payload.get("userDetails") or {}
    chat_history = start_payload.get("chatHistory") or []
    requested_voice = start_payload.get("voiceName")
    voice_name = requested_voice if requested_voice in PRESET_VOICES else pick_default_voice(astrologer.get("name", ""))

    system_prompt = build_system_prompt(astrologer, user_details, is_live_call=True)

    function_declarations = [
        types.FunctionDeclaration(
            name="end_call",
            description=(
                "Gracefully end the live voice consultation once the caller clearly says goodbye, "
                "asks to hang up, or indicates the consultation is complete. "
                "Always deliver a brief warm closing blessing in the same turn."
            ),
            behavior="NON_BLOCKING",
            parameters={
                "type": "OBJECT",
                "properties": {
                    "reason": {
                        "type": "STRING",
                        "description": "Short reason such as 'caller_said_goodbye' or 'consultation_complete'."
                    }
                },
                "required": [],
            },
        )
    ]
    if pinecone_index:
        function_declarations.append(
            types.FunctionDeclaration(
                name="lookup_astrology_knowledge",
                description="Search the Vedic astrology knowledge base (Pinecone) for remedies, doshas (Manglik, Sade Sati), house meanings, planets, gemstones, and guidance.",
                behavior="NON_BLOCKING",
                parameters={
                    "type": "OBJECT",
                    "properties": {
                        "query": {
                            "type": "STRING",
                            "description": "The astrology question, planet, house, dosha, or remedy topic to look up."
                        }
                    },
                    "required": ["query"],
                },
            )
        )
    tools = [types.Tool(function_declarations=function_declarations)]

    live_config_kwargs = {
        "response_modalities": [types.Modality.AUDIO],
        "system_instruction": types.Content(parts=[types.Part(text=system_prompt)]),
        "speech_config": types.SpeechConfig(
            voice_config=types.VoiceConfig(
                prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=voice_name)
            )
        ),
        "input_audio_transcription": types.AudioTranscriptionConfig(),
        "output_audio_transcription": types.AudioTranscriptionConfig(),
    }
    if tools:
        live_config_kwargs["tools"] = tools

    config = types.LiveConnectConfig(**live_config_kwargs)

    print(f"[/ws/live-call] Opening Gemini Live session: model={LIVE_MODEL}, voice={voice_name}, rag={bool(tools)}")

    try:
        async with ai_client.aio.live.connect(model=LIVE_MODEL, config=config) as session:
            await websocket.send_json({
                "type": "ready",
                "model": LIVE_MODEL,
                "voiceName": voice_name,
                "ragEnabled": bool(tools),
            })

            # Seed recent text chat history if present, then trigger a natural opening greeting
            turns = []
            for msg in chat_history[-6:]:
                content = (msg.get("content") or "").strip()
                if not content:
                    continue
                role = "user" if msg.get("role") == "user" else "model"
                turns.append({"role": role, "parts": [{"text": content}]})

            if turns:
                with contextlib.suppress(Exception):
                    await session.send_client_content(turns=turns, turn_complete=False)

            caller_name = (user_details.get("name") or "").strip()
            greeting_cue = (
                f"The caller{' named ' + caller_name if caller_name else ''} just connected to a live voice call with you. "
                "Greet them warmly in 1-2 short natural spoken sentences in Hinglish and ask what you can guide them on today."
            )
            await session.send_client_content(
                turns=[{"role": "user", "parts": [{"text": greeting_cue}]}],
                turn_complete=True,
            )

            stop_event = asyncio.Event()

            async def client_to_gemini():
                try:
                    while not stop_event.is_set():
                        raw = await websocket.receive_text()
                        msg = json.loads(raw)
                        msg_type = msg.get("type")

                        if msg_type == "audio":
                            b64_data = msg.get("data")
                            if b64_data:
                                pcm_bytes = base64.b64decode(b64_data)
                                await session.send_realtime_input(
                                    audio=types.Blob(data=pcm_bytes, mime_type="audio/pcm;rate=16000")
                                )
                        elif msg_type == "audio_stream_end":
                            await session.send_realtime_input(audio_stream_end=True)
                        elif msg_type == "text":
                            text = (msg.get("text") or "").strip()
                            if text:
                                await session.send_realtime_input(text=text)
                        elif msg_type == "end":
                            stop_event.set()
                            return
                except WebSocketDisconnect:
                    print("[/ws/live-call] Client disconnected")
                    stop_event.set()
                except Exception as exc:
                    print(f"[/ws/live-call] client_to_gemini error: {exc}")
                    stop_event.set()

            async def gemini_to_client():
                try:
                    while not stop_event.is_set():
                        async for response in session.receive():
                            if stop_event.is_set():
                                return

                            if getattr(response, "go_away", None):
                                time_left = getattr(response.go_away, "time_left", None)
                                await websocket.send_json({
                                    "type": "go_away",
                                    "timeLeft": str(time_left) if time_left else None,
                                })

                            # Handle live non-blocking tool calls (RAG + end_call)
                            tool_call = getattr(response, "tool_call", None)
                            if tool_call and getattr(tool_call, "function_calls", None):
                                function_responses = []
                                for call in tool_call.function_calls:
                                    if call.name == "end_call":
                                        args = call.args or {}
                                        reason = str(args.get("reason") or "consultation_complete")
                                        print(f"[/ws/live-call] Astrologer requested end_call: {reason}")
                                        function_responses.append(
                                            types.FunctionResponse(
                                                id=call.id,
                                                name=call.name,
                                                response={"status": "ending_after_farewell"},
                                            )
                                        )
                                        await websocket.send_json({
                                            "type": "call_ending",
                                            "reason": reason,
                                        })
                                    elif call.name == "lookup_astrology_knowledge":
                                        args = call.args or {}
                                        q = args.get("query", "")
                                        await websocket.send_json({
                                            "type": "tool_status",
                                            "status": "Checking your chart...",
                                        })
                                        try:
                                            result_text = await asyncio.to_thread(query_knowledge_base, q, 3)
                                            if not result_text:
                                                result_text = "No specific indexed passage matched; rely on classical Vedic astrology principles."
                                        except Exception as rag_err:
                                            print(f"[/ws/live-call] RAG tool error: {rag_err}")
                                            result_text = "Knowledge base temporarily unavailable; answer using classical Vedic astrology."
                                        finally:
                                            await websocket.send_json({"type": "tool_status", "status": None})

                                        function_responses.append(
                                            types.FunctionResponse(
                                                id=call.id,
                                                name=call.name,
                                                response={"knowledge": result_text},
                                            )
                                        )
                                if function_responses:
                                    await session.send_tool_response(function_responses=function_responses)

                            sc = getattr(response, "server_content", None)
                            if not sc:
                                continue

                            # Process ALL parts in each server event
                            model_turn = getattr(sc, "model_turn", None)
                            if model_turn and getattr(model_turn, "parts", None):
                                for part in model_turn.parts:
                                    inline_data = getattr(part, "inline_data", None)
                                    if inline_data and getattr(inline_data, "data", None):
                                        raw_audio = inline_data.data
                                        if isinstance(raw_audio, (bytes, bytearray)):
                                            audio_b64 = base64.b64encode(raw_audio).decode("utf-8")
                                        else:
                                            audio_b64 = str(raw_audio)
                                        await websocket.send_json({
                                            "type": "audio",
                                            "data": audio_b64,
                                            "sampleRate": 24000,
                                        })

                            in_tr = getattr(sc, "input_transcription", None)
                            if in_tr and getattr(in_tr, "text", None):
                                await websocket.send_json({
                                    "type": "transcript",
                                    "role": "user",
                                    "text": in_tr.text,
                                })

                            out_tr = getattr(sc, "output_transcription", None)
                            if out_tr and getattr(out_tr, "text", None):
                                await websocket.send_json({
                                    "type": "transcript",
                                    "role": "astrologer",
                                    "text": out_tr.text,
                                })

                            if getattr(sc, "interrupted", False) is True:
                                await websocket.send_json({"type": "interrupted"})

                            if getattr(sc, "turn_complete", False) is True:
                                await websocket.send_json({"type": "turn_complete"})
                except WebSocketDisconnect:
                    print("[/ws/live-call] Client disconnected during send")
                    stop_event.set()
                except Exception as exc:
                    print(f"[/ws/live-call] gemini_to_client error: {exc}")
                    with contextlib.suppress(Exception):
                        await websocket.send_json({"type": "error", "message": str(exc)})
                    stop_event.set()

            c2g = asyncio.create_task(client_to_gemini())
            g2c = asyncio.create_task(gemini_to_client())
            done, pending = await asyncio.wait({c2g, g2c}, return_when=asyncio.FIRST_COMPLETED)
            stop_event.set()
            for task in pending:
                task.cancel()
                with contextlib.suppress(asyncio.CancelledError):
                    await task
            for task in done:
                with contextlib.suppress(Exception):
                    task.result()

    except Exception as e:
        print(f"[/ws/live-call] Session error: {e}")
        with contextlib.suppress(Exception):
            await websocket.send_json({
                "type": "error",
                "message": f"Gemini Live session failed: {str(e)}",
            })
    finally:
        with contextlib.suppress(Exception):
            await websocket.close()
        print("[/ws/live-call] Session closed")


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "geminiConfigured": bool(ai_client),
        "ragConfigured": bool(pinecone_index),
        "liveModel": LIVE_MODEL,
        "voices": sorted(PRESET_VOICES),
    }
