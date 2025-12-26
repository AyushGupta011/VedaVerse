import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Calendar, Star, Users, MessageSquare, Shield, Clock, ChevronRight } from 'lucide-react';
import ZodiacScene from '../components/3d/ZodiacScene';
import AstrologerCard from '../components/astrologers/AstrologerCard';
import { astrologersAPI } from '../utils/api';
import { useAuth } from '../utils/auth';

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
      <section className="relative overflow-hidden bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative container mx-auto py-16 md:py-24 md:mt-0 mt-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="text-white"
            >
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Connect with Expert{' '}
                <span className="bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent">
                  AI Astrologers
                </span>
              </h1>
              <p className="text-xl mb-8 text-gray-300">
                Real-time astrological guidance from our team of 12+ expert astrologers.
                Get personalized predictions for love, career, health, and more.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/astrologers">
                  <button className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-3 px-8 rounded-full text-lg hover:shadow-lg hover:scale-105 transition-all duration-300">
                    Explore Astrologers
                  </button>
                </Link>
                {!user && (
                  <Link to="/login">
                    <button className="bg-transparent border-2 border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-white font-bold py-3 px-8 rounded-full text-lg transition-all duration-300">
                      Start Free Chat
                    </button>
                  </Link>
                )}
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className=" w-[50rem] rounded-3xl overflow-hidden shadow-2xl">
                <ZodiacScene/>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Trusted by Thousands
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: stats.totalConsultations.toLocaleString() + '+', label: 'Consultations', color: 'text-[#fd8d00]' },
              { value: stats.activeAstrologers + '+', label: 'Active Astrologers', color: 'text-[#fd8d00]' },
              { value: stats.successRate + '%', label: 'Success Rate', color: 'text-[#fd8d00]' },
              { value: stats.avgRating + '⭐', label: 'Average Rating', color: 'text-[#fd8d00]' }
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className={`text-4xl md:text-5xl font-bold ${stat.color} mb-2`}>
                  {stat.value}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Why Choose AstroTalk?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300"
              >
                <div className={`${feature.color} mb-4`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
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
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {astrologers.map((astrologer) => (
                <AstrologerCard key={astrologer._id} astrologer={astrologer} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 bg-gradient-to-r from-gray-50 to-gray-100">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                title: 'Choose Your Astrologer',
                description: 'Browse through our verified astrologers based on expertise, ratings, and specialization.',
                color: 'from-yellow-400 to-orange-500'
              },
              {
                step: '02',
                title: 'Start Chat Session',
                description: 'Connect instantly via chat, audio, or video call with your chosen astrologer.',
                color: 'from-purple-400 to-pink-500'
              },
              {
                step: '03',
                title: 'Get Personalized Guidance',
                description: 'Receive accurate predictions and remedies based on your birth chart analysis.',
                color: 'from-blue-400 to-cyan-500'
              }
            ].map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <div className="bg-white rounded-xl shadow-lg p-8 text-center">
                  <div className={`inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r ${step.color} text-white rounded-full text-2xl font-bold mb-6`}>
                    {step.step}
                  </div>
                  <h3 className="text-xl font-bold mb-4 text-gray-800">{step.title}</h3>
                  <p className="text-gray-600">{step.description}</p>
                </div>
                {index < 2 && (
                  <div className="hidden md:block absolute top-1/2 right-0 transform translate-x-1/2 -translate-y-1/2">
                    <div className="w-12 h-0.5 bg-gray-300" />
                    <div className="w-0.5 h-12 bg-gray-300 mx-auto" />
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
      <section className="py-16 bg-gradient-to-r from-yellow-500 to-orange-500">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Ready to Discover Your Future?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied users who found clarity and guidance through our expert astrologers.
          </p>
          <Link to={user ? "/astrologers" : "/login"}>
            <button className="bg-white text-yellow-600 font-bold py-3 px-8 rounded-full text-lg hover:shadow-xl hover:scale-105 transition-all duration-300">
              Get Started Now
            </button>
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;