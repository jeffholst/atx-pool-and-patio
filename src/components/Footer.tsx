
import React from 'react';

const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();
  
  return (
    <footer className="bg-gray-900 text-white">
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <div className="text-2xl font-bold mb-4 flex items-center">
              <span className="text-3xl mr-1">💧</span> ATX Pool and Patio
            </div>
            <p className="text-gray-400 mb-4">
              Professional pool cleaning and maintenance services for residential and commercial properties.
            </p>
          </div>
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">Home</a>
              </li>
              <li>
                <a href="#about" className="text-gray-400 hover:text-white transition-colors">About Us</a>
              </li>
              <li>
                <a href="#services" className="text-gray-400 hover:text-white transition-colors">Services</a>
              </li>
              <li>
                <a href="#free-quote" className="text-gray-400 hover:text-white transition-colors">Free Quote</a>
              </li>
              <li>
                <a href="#faqs" className="text-gray-400 hover:text-white transition-colors">FAQs</a>
              </li>
              <li>
                <a href="#contact" className="text-gray-400 hover:text-white transition-colors">Contact</a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Services</h3>
            <ul className="space-y-2">
              <li>
                <a href="#services" className="text-gray-400 hover:text-white transition-colors">Pool Cleaning</a>
              </li>
              <li>
                <a href="#services" className="text-gray-400 hover:text-white transition-colors">Water Testing</a>
              </li>
              <li>
                <a href="#services" className="text-gray-400 hover:text-white transition-colors">Equipment Repair</a>
              </li>
              <li>
                <a href="#services" className="text-gray-400 hover:text-white transition-colors">Pool Opening</a>
              </li>
              <li>
                <a href="#services" className="text-gray-400 hover:text-white transition-colors">Pool Closing</a>
              </li>
              <li>
                <a href="#services" className="text-gray-400 hover:text-white transition-colors">Green Pool Recovery</a>
              </li>
            </ul>
          </div>
          
          <div>
            <h3 className="text-lg font-semibold mb-4">Business Hours</h3>
            <ul className="space-y-2 text-gray-400">
              <li className="flex justify-between">
                <span>Monday - Friday:</span>
                <span>8:00 AM - 6:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span>Saturday:</span>
                <span>9:00 AM - 4:00 PM</span>
              </li>
              <li className="flex justify-between">
                <span>Sunday:</span>
                <span>Closed</span>
              </li>
            </ul>
            <div className="mt-6">
              <h3 className="text-lg font-semibold mb-2">Contact Us</h3>
              <p className="text-gray-400">(512) 638-7703</p>
              <p className="text-gray-400"><a href="mailto:support@atxpoolandpatio.com?subject=ATX%20Pool%20and%20Patio">support@atxpoolandpatio.com</a></p>
            </div>
          </div>
        </div>
        
        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-400">
          <p>© {currentYear} ATX Pool and Patio. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
