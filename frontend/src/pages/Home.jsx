import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, Star, Users, MessageSquare, Shield, Clock, ChevronRight } from 'lucide-react';
// import ZodiacScene from '../components/3d/ZodiacScene';
import AstrologerCard from '../components/astrologers/AstrologerCard';
import { astrologersAPI } from '../utils/api';
import { useAuth } from '../utils/auth';

const AnimatedNumber = ({ value, suffix = '', decimals = 0, duration = 1200 }) => {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let frame;
    const start = performance.now();
    const from = 0;
    const to = value;

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const current = from + (to - from) * progress;
      setDisplay(current);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  const formatted = display.toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });

  return <>{formatted}{suffix}</>;
};

const Home = () => {
  const [stats, setStats] = useState({
    totalConsultations: 0,
    activeAstrologers: 0,
    successRate: 98.5,
    avgRating: 4.7
  });

  const [astrologers, setAstrologers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchHomeData();
  }, []);

  const fetchHomeData = async () => {
    setIsLoading(true);
    try {
      const response = await astrologersAPI.getAll();
      const astrologersData = response.data;
      
      const totalConsultations = astrologersData.reduce((sum, a) => sum + (a.totalConsultations || 0), 0);
      const activeAstrologers = astrologersData.filter(a => a.isOnline).length;
      const avgRating = astrologersData.length > 0 
        ? astrologersData.reduce((sum, a) => sum + (a.rating || 0), 0) / astrologersData.length
        : 4.7;
      
      setStats({
        totalConsultations,
        activeAstrologers,
        successRate: 98.5,
        avgRating: parseFloat(avgRating.toFixed(1))
      });

      // Get top 4 rated astrologers
      const topAstrologers = [...astrologersData]
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 4);
      
      setAstrologers(topAstrologers);
    } catch (error) {
      console.error('Error fetching home data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const features = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: "100% Authentic",
      description: "Real astrologers with years of experience, no AI-generated responses.",
      color: "text-green-600"
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: "24/7 Availability",
      description: "Connect anytime with our always-available expert astrologers.",
      color: "text-blue-600"
    },
    {
      icon: <MessageSquare className="w-8 h-8" />,
      title: "Real-time Chat",
      description: "Instant messaging with typing indicators and live responses.",
      color: "text-purple-600"
    },
    {
      icon: <Calendar className="w-8 h-8" />,
      title: "Personalized Kundli",
      description: "Generate detailed horoscope charts based on your birth details.",
      color: "text-orange-600"
    }
  ];

  const testimonials = [
    {
      name: "Priya Sharma",
      location: "Mumbai",
      text: "Got amazing career guidance from Dr. Priya. She accurately predicted my promotion timeline!",
      rating: 5
    },
    {
      name: "Rajesh Kumar",
      location: "Delhi",
      text: "Pandit Rajesh helped resolve my family issues with simple remedies that actually worked.",
      rating: 5
    },
    {
      name: "Anjali Mehta",
      location: "Bangalore",
      text: "Love reading with Tarot Master Anjali was incredibly accurate. Highly recommend!",
      rating: 4
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white">
        <div className="absolute inset-0">
          <div className="absolute -left-16 top-12 h-64 w-64 bg-amber-400/12 blur-3xl" />
          <div className="absolute right-10 -bottom-10 h-80 w-80 bg-amber-200/10 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(255,255,255,0.06),transparent_32%),radial-gradient(circle_at_78%_12%,rgba(255,255,255,0.04),transparent_28%)]" />
          <div className="absolute inset-0 opacity-25 [mask-image:radial-gradient(circle_at_center,white,transparent_65%)] bg-[linear-gradient(115deg,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(205deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:140px_140px]" />
        </div>
        <div className="relative container mx-auto px-4 py-16 md:py-24 md:mt-0 mt-20">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="space-y-6"
            >
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white/10 border border-white/10 backdrop-blur shadow-lg shadow-black/20">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm font-semibold tracking-tight">{stats.activeAstrologers}+ astrologers live</span>
                <span className="text-xs text-gray-300">Replies in under 60s</span>
              </div>

              <div className="space-y-4">
                <p className="text-sm uppercase tracking-[0.22em] text-amber-200/80">Modern Vedic guidance</p>
                <h1 className="text-4xl md:text-6xl font-bold leading-tight tracking-tight">
                  Ai astrologers,
                  <span className="block text-amber-300">with near-instant clarity</span>
                </h1>
                <p className="text-lg md:text-xl text-gray-200/90 max-w-2xl">
                  Verified experts for love, career, finance, and wellness , with Ai, You get focused answers, fast.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 pt-2">
                <Link to="/astrologers">
                  <button className="bg-amber-500 text-black font-semibold py-3 px-8 rounded-full text-lg shadow-lg shadow-amber-500/25 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-500/35 transition-all duration-300">
                    Explore astrologers
                  </button>
                </Link>
                {!user && (
                  <Link to="/login">
                    <button className="border border-white/30 text-white hover:bg-white hover:text-black font-semibold py-3 px-8 rounded-full text-lg transition-all duration-300">
                      Start free chat
                    </button>
                  </Link>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-4 pt-4">
                {[{
                  label: 'Consultations completed',
                  value: `${stats.totalConsultations.toLocaleString()}+`,
                  icon: <Users className="w-5 h-5 text-amber-300" />
                }, {
                  label: 'Average rating',
                  value: `${stats.avgRating} / 5`,
                  icon: <Star className="w-5 h-5 text-amber-300" />
                }].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 px-4 py-3 backdrop-blur shadow-sm shadow-black/20">
                    <div className="h-10 w-10 rounded-xl bg-white/10 flex items-center justify-center">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-gray-300 text-sm">{item.label}</p>
                      <p className="text-xl font-semibold text-white">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex items-center gap-4 pt-2">
                <div className="flex -space-x-3">
                  {['PS', 'RK', 'AM', 'VS'].map((initial, idx) => (
                    <div
                      key={idx}
                      className="h-10 w-10 rounded-full border border-white/20 bg-white/15 backdrop-blur flex items-center justify-center text-sm font-semibold text-white"
                    >
                      {initial}
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-white font-semibold">Trusted by 150k+ members</p>
                  <p className="text-sm text-gray-400">Secure payments, private chats, no screenshots shared</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.1 }}
              className="relative"
            >
              <div className="relative rounded-3xl border border-white/10 bg-white/5 backdrop-blur shadow-2xl p-6 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
                <div className="absolute inset-0 opacity-30 [mask-image:radial-gradient(circle_at_center,white,transparent_68%)] bg-[radial-gradient(circle_at_center,#f7d08a1f,transparent_60%),conic-gradient(from_0deg_at_50%_50%,rgba(255,255,255,0.08)_0deg,transparent_120deg,rgba(255,255,255,0.08)_240deg,transparent_360deg)]" />

                <div className="relative aspect-[4/3] rounded-2xl bg-gradient-to-br from-slate-800 via-slate-900 to-black border border-white/5 overflow-hidden flex items-center justify-center">
                  <div className="absolute inset-0 opacity-35 [mask-image:radial-gradient(circle_at_center,white,transparent_70%)] bg-[linear-gradient(120deg,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(210deg,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:140px_140px]" />
                  <div className="h-44 w-44 rounded-full bg-gradient-to-br from-amber-300/40 via-amber-200/16 to-amber-500/12 blur-2xl" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-52 h-52 rounded-full border border-white/10" />
                    <div className="absolute w-32 h-32 rounded-full border border-white/10 rotate-6" />
                  </div>
                  <div className="relative text-center space-y-2 z-10">
                    <p className="text-sm text-gray-300">Next available expert in</p>
                    <p className="text-3xl font-semibold text-amber-200">under 60 seconds</p>
                    <p className="text-xs text-gray-400">Live chat · Voice · Video</p>
                  </div>
               
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  {[{
                    label: 'Verified experts',
                    value: `${stats.activeAstrologers}+ online`,
                    icon: <Shield className="w-4 h-4 text-amber-200" />
                  }, {
                    label: 'Avg. response time',
                    value: '54s',
                    icon: <Clock className="w-4 h-4 text-amber-200" />
                  }, {
                    label: 'Consults today',
                    value: `${Math.max(stats.totalConsultations - 200, 120)}+`,
                    icon: <MessageSquare className="w-4 h-4 text-amber-200" />
                  }, {
                    label: 'Client repeat rate',
                    value: '84%',
                    icon: <Users className="w-4 h-4 text-amber-200" />
                  }].map((card, index) => (
                    <div key={index} className="rounded-xl bg-white/5 border border-white/10 px-4 py-3 flex items-start gap-3">
                      <div className="h-9 w-9 rounded-lg bg-white/10 flex items-center justify-center shadow-inner shadow-black/20">
                        {card.icon}
                      </div>
                      <div>
                        <p className="text-sm text-gray-300">{card.label}</p>
                        <p className="text-lg font-semibold text-white">{card.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Trusted by Thousands
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: stats.totalConsultations, suffix: '+', label: 'Consultations', color: 'text-amber-600', decimals: 0 },
              { value: stats.activeAstrologers, suffix: '+', label: 'Active Astrologers', color: 'text-amber-600', decimals: 0 },
              { value: stats.successRate, suffix: '%', label: 'Success Rate', color: 'text-amber-600', decimals: 1 },
              { value: stats.avgRating, suffix: '⭐', label: 'Average Rating', color: 'text-amber-600', decimals: 1 }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center rounded-2xl bg-white shadow-sm shadow-slate-200 px-6 py-6 border border-slate-100"
              >
                <div className={`text-4xl md:text-5xl font-bold ${stat.color} mb-2`}>
                  <AnimatedNumber value={stat.value} suffix={stat.suffix} decimals={stat.decimals} />
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-slate-950 text-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12 space-y-3">
            <p className="text-sm uppercase tracking-[0.18em] text-amber-300/80">Why choose us</p>
            <h2 className="text-3xl font-bold">Real guidance, zero guesswork</h2>
            <p className="text-gray-300 max-w-3xl mx-auto">High-contrast layout keeps focus on what matters: authentic experts, fast response, and secure sessions.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-xl border border-white/10 bg-white/5 p-6 backdrop-blur hover:border-amber-400/50 hover:shadow-[0_15px_40px_-20px_rgba(0,0,0,0.8)] transition-all"
              >
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-amber-400/20 text-amber-200">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2 text-white">{feature.title}</h3>
                <p className="text-gray-300 leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Astrologers */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-12">
            <div>
              <h2 className="text-3xl font-bold text-gray-800">Featured Astrologers</h2>
              <p className="text-gray-600 mt-2">Connect with our top-rated experts</p>
            </div>
            <Link to="/astrologers">
              <button className="flex items-center text-yellow-600 hover:text-yellow-700 font-bold">
                View All
                <ChevronRight className="w-5 h-5 ml-1" />
              </button>
            </Link>
          </div>
          
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-gray-100 rounded-xl p-6 animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-lg mb-4" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 items-stretch">
              {astrologers.map((astrologer) => (
                <AstrologerCard key={astrologer._id} astrologer={astrologer} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-slate-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">How It Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Choose Your Astrologer',
                description: 'Browse through our verified astrologers based on expertise, ratings, and specialization.',
                color: 'from-amber-400 to-amber-600'
              },
              {
                step: '02',
                title: 'Start Chat Session',
                description: 'Connect instantly via chat, audio, or video call with your chosen astrologer.',
                color: 'from-amber-400 to-amber-600'
              },
              {
                step: '03',
                title: 'Get Personalized Guidance',
                description: 'Receive accurate predictions and remedies based on your birth chart analysis.',
                color: 'from-amber-400 to-amber-600'
              }
            ].map((step, index) => (
              <motion.div
                key={step.step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}   
                className="relative"
              >
                <div className="bg-white rounded-2xl shadow-xl shadow-slate-200 p-8 text-center border border-slate-100">
                  <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r ${step.color} text-white rounded-full text-2xl font-bold mb-6 shadow-lg shadow-amber-500/25`}>
                    {step.step}
                  </div>
                  <h3 className="text-xl font-bold mb-4 text-gray-800">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
                {index < 2 && (
                  <div className="hidden md:block absolute top-1/2 right-0 translate-x-1/2 -translate-y-1/2" aria-hidden="true">
                    <div className="w-12 h-0.5 bg-amber-200" />
                    <div className="w-0.5 h-12 bg-amber-200 mx-auto" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            What Our Users Say
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-50 rounded-xl p-6 shadow-lg"
              >
                <div className="flex items-center mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-5 h-5 ${i < testimonial.rating ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
                    />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 italic">"{testimonial.text}"</p>
                <div className="flex items-center">
                  <div className="w-12 h-12 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold mr-4">
                    {testimonial.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{testimonial.name}</h4>
                    <p className="text-gray-600 text-sm">{testimonial.location}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-br from-slate-950 via-slate-900 to-black text-white">
        <div className="container mx-auto px-4 text-center">
          <div className="mx-auto max-w-3xl space-y-4">
            <p className="text-sm uppercase tracking-[0.2em] text-amber-300/80">Start today</p>
            <h2 className="text-3xl md:text-4xl font-bold">
              Ready to discover what comes next?
            </h2>
            <p className="text-xl text-gray-300">
              Join thousands who found clarity through private sessions. Verified experts, secure chats, and quick answers when life feels uncertain.
            </p>
          </div>
          <div className="flex justify-center gap-4 mt-8">
            <Link to={user ? "/astrologers" : "/login"}>
              <button className="bg-amber-500 text-black font-semibold py-3 px-8 rounded-full text-lg shadow-lg shadow-amber-500/20 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-500/30 transition-all duration-300">
                Get started now
              </button>
            </Link>
            <Link to="/astrologers">
              <button className="border border-white/30 text-white hover:bg-white hover:text-black font-semibold py-3 px-8 rounded-full text-lg transition-all duration-300">
                Browse experts
              </button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;