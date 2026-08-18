/**
 * FILE PURPOSE:
 * Footer component providing site navigation links, coverage cities, and Nigerian trades summary.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { FiPhone, FiMail, FiMapPin } from "react-icons/fi";
import { FaWrench, FaShieldAlt } from "react-icons/fa";

const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800 text-gray-400 pt-16 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 flex items-center justify-center text-white">
                <FaWrench className="text-xl" />
              </div>
              <span className="text-xl font-bold text-white">
                Artisan<span className="text-emerald-500">Finder</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-gray-400">
              Nigeria’s premier verified marketplace connecting homeowners, real estate developers, and businesses with skilled tradespeople.
            </p>
            <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold bg-emerald-950/60 p-2.5 rounded-xl border border-emerald-800/50">
              <FaShieldAlt className="text-base" />
              <span>100% Identity & Trade Skill Verified Artisans</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Popular Trades</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link to="/directory?profession=Electrician" className="hover:text-emerald-400">Electrical Wiring & Inverters</Link></li>
              <li><Link to="/directory?profession=Plumber" className="hover:text-emerald-400">Plumbing & Borehole Repairs</Link></li>
              <li><Link to="/directory?profession=AC+Technician" className="hover:text-emerald-400">Air Conditioner Technicians</Link></li>
              <li><Link to="/directory?profession=Solar+Installer" className="hover:text-emerald-400">Solar & Battery Engineers</Link></li>
              <li><Link to="/directory?profession=Carpenter" className="hover:text-emerald-400">Carpentry & Cabinetry</Link></li>
              <li><Link to="/directory?profession=POP+Installer" className="hover:text-emerald-400">POP Ceiling & Wall Screeding</Link></li>
            </ul>
          </div>

          {/* Coverage Locations */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Coverage Cities</h3>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-2"><FiMapPin className="text-emerald-500" /> Lagos (Ikeja, Lekki, Surulere)</li>
              <li className="flex items-center gap-2"><FiMapPin className="text-emerald-500" /> Abuja FCT (Garki, Wuse, Maitama)</li>
              <li className="flex items-center gap-2"><FiMapPin className="text-emerald-500" /> Rivers (Port Harcourt GRA)</li>
              <li className="flex items-center gap-2"><FiMapPin className="text-emerald-500" /> Oyo (Ibadan Bodija)</li>
              <li className="flex items-center gap-2"><FiMapPin className="text-emerald-500" /> Kano & Enugu State</li>
            </ul>
          </div>

          {/* Contact & Support */}
          <div>
            <h3 className="text-white font-semibold text-base mb-4">Support & Contact</h3>
            <div className="space-y-3 text-sm">
              <p className="flex items-center gap-2 text-gray-300">
                <FiPhone className="text-emerald-500" /> +234 (0) 800-ARTISAN-NG
              </p>
              <p className="flex items-center gap-2 text-gray-300">
                <FiMail className="text-emerald-500" /> support@artisanfinder.ng
              </p>
              <p className="text-xs text-gray-500 pt-2">
                Designed for high security with httpOnly cookie JWT transport, Helmet headers, and zero client-side credential exposure.
              </p>
            </div>
          </div>

        </div>

        <div className="border-t border-slate-900 mt-12 pt-8 text-center text-xs text-gray-500">
          © {new Date().getFullYear()} Artisan Finder Nigeria. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
