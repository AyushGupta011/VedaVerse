import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Facebook, Twitter, Instagram } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">✦</span>
              </div>
              <h2 className="text-2xl font-bold">VedaVerse</h2>
            </div>
            <p className="text-gray-400 mb-4">
              Connecting you with authentic astrologers for genuine guidance and solutions.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors">
                <Twitter size={20} />
              </a>
              <a href="#" className="text-gray-400 hover:text-yellow-400 transition-colors">
                <Instagram size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-bold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="text-gray-400 hover:text-yellow-400 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/astrologers" className="text-gray-400 hover:text-yellow-400 transition-colors">
                  Astrologers
                </Link>
              </li>
              <li>
                <Link to="/kundli" className="text-gray-400 hover:text-yellow-400 transition-colors">
                  Kundli Analysis
                </Link>
              </li>
              <li>
                <Link to="/profile" className="text-gray-400 hover:text-yellow-400 transition-colors">
                  My Profile
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-bold mb-4">Services</h3>
            <ul className="space-y-2">
              <li className="text-gray-400">Live Chat Consultation</li>
              <li className="text-gray-400">Kundli Matching</li>
              <li className="text-gray-400">Career Guidance</li>
              <li className="text-gray-400">Love & Relationship</li>
              <li className="text-gray-400">Health Predictions</li>
              <li className="text-gray-400">Business Astrology</li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-bold mb-4">Contact Us</h3>
            <ul className="space-y-3">
              <li className="flex items-center space-x-3 text-gray-400">
                <Phone size={18} />
                <span>+91 9336-837889</span>
              </li>
              <li className="flex items-center space-x-3 text-gray-400">
                <Mail size={18} />
                <span>support@vedaverse.com</span>
              </li>
              <li className="flex items-center space-x-3 text-gray-400">
                <MapPin size={18} />
                <span>Ghaziabad, India</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-gray-400">
            © {new Date().getFullYear()} VedaVerse. All rights reserved.
          </p>
          <p className="text-gray-500 text-sm mt-2">
            This platform connects you with real astrologers. Results may vary.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;