import { appConfig } from '../../config/appConfig';

const currentYear = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-white/70 bg-[#FFFFFF]/70 px-4 py-4 backdrop-blur-sm">
      <p className="text-center text-xs text-[#475569]">
        © {currentYear} {appConfig.appName}. All rights reserved.
      </p>
    </footer>
  );
}
