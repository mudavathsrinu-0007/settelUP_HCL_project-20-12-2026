import { appConfig } from '../../config/appConfig';

const currentYear = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t bg-white px-4 py-5">
      <p className="text-center text-sm text-slate-500">
        © {currentYear} {appConfig.appName}. All rights reserved.
      </p>
    </footer>
  );
}
