import Link from "next/link";
import { Twitter, Instagram, Linkedin, Github } from "lucide-react";

export const Footer = () => {
  return (
    <footer className="border-t border-white/5 bg-[#020205] pt-20 pb-10">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
            <div className="col-span-1 md:col-span-1">
                <div className="flex items-center gap-2 mb-6">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center font-bold text-lg text-white">
                    O
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white">OneEdu</span>
                </div>
                <p className="text-gray-500 text-sm leading-relaxed mb-6">
                    The modern operating system for schools. Secure, fast, and reliable.
                </p>
                <div className="flex gap-4">
                    <Link href="#" className="text-gray-500 hover:text-white transition-colors"><Twitter className="w-5 h-5" /></Link>
                    <Link href="#" className="text-gray-500 hover:text-white transition-colors"><Instagram className="w-5 h-5" /></Link>
                    <Link href="#" className="text-gray-500 hover:text-white transition-colors"><Linkedin className="w-5 h-5" /></Link>
                </div>
            </div>

            <div className="col-span-1">
                <h4 className="font-bold text-white mb-6">Product</h4>
                <ul className="space-y-3 text-sm text-gray-500">
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Features</Link></li>
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Pricing</Link></li>
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Security</Link></li>
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Changelog</Link></li>
                </ul>
            </div>

             <div className="col-span-1">
                <h4 className="font-bold text-white mb-6">Company</h4>
                <ul className="space-y-3 text-sm text-gray-500">
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">About</Link></li>
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Blog</Link></li>
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Careers</Link></li>
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Contact</Link></li>
                </ul>
            </div>

             <div className="col-span-1">
                <h4 className="font-bold text-white mb-6">Legal</h4>
                <ul className="space-y-3 text-sm text-gray-500">
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Privacy Policy</Link></li>
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Terms of Service</Link></li>
                    <li><Link href="#" className="hover:text-blue-400 transition-colors">Cookie Policy</Link></li>
                </ul>
            </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-gray-600 text-sm">
            © 2026 OneEdu Inc. All rights reserved.
          </div>
          <div className="flex items-center gap-6 text-sm text-gray-600">
             <span>Made with ❤️ for Education</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
