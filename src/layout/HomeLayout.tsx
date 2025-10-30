// import React from "react";
// import { Outlet } from "react-router-dom";
// import logo from "../assets/logo.png";

// const HomeLayout: React.FC = () => {
//   return (
//     <div className="w-full min-h-dvh flex flex-col items-center justify-center gap-4 py-10 px-4 bg-neutral-100 dark:bg-neutral-900">
//       <div className="">
//         <img
//           src={logo}
//           alt="App Logo"
//           className="w-40 mb-4"
//           loading="lazy"
//         />
//       </div>
//       <div className="w-full max-w-md p-8 border border-neutral-200 dark:border-neutral-700 rounded-lg bg-neutral-50 dark:bg-neutral-800 shadow-md">
//         <Outlet />
//       </div>
//     </div>
//   );
// };

// export default HomeLayout;

// import React from "react";
// import { Outlet } from "react-router-dom";
// import logo from "../assets/logo.png";

// const HomeLayout: React.FC = () => {
//   return (
//     <div className="w-full min-h-dvh flex flex-col items-center justify-center gap-4 py-10 px-4 bg-neutral-100 dark:bg-neutral-900 relative overflow-hidden">
//       {/* Solar Power Background Vector */}
//       <div className="absolute bottom-0 left-0 right-0 opacity-10 dark:opacity-20 pointer-events-none">
//         <svg
//           width="100%"
//           height="300"
//           viewBox="0 0 800 300"
//           className="w-full h-auto"
//           preserveAspectRatio="xMidYEnd slice"
//         >
//           {/* Solar Panels */}
//           <g stroke="currentColor" strokeWidth="1.5" fill="none" className="text-neutral-600 dark:text-neutral-400">
//             {/* Main Solar Panel Array */}
//             <rect x="100" y="150" width="80" height="60" rx="4" />
//             <rect x="190" y="150" width="80" height="60" rx="4" />
//             <rect x="280" y="150" width="80" height="60" rx="4" />
//             <rect x="370" y="150" width="80" height="60" rx="4" />
//             <rect x="460" y="150" width="80" height="60" rx="4" />
//             <rect x="550" y="150" width="80" height="60" rx="4" />
            
//             {/* Panel Grid Lines */}
//             <line x1="120" y1="150" x2="120" y2="210" />
//             <line x1="140" y1="150" x2="140" y2="210" />
//             <line x1="160" y1="150" x2="160" y2="210" />
//             <line x1="100" y1="170" x2="180" y2="170" />
//             <line x1="100" y1="190" x2="180" y2="190" />
            
//             <line x1="210" y1="150" x2="210" y2="210" />
//             <line x1="230" y1="150" x2="230" y2="210" />
//             <line x1="250" y1="150" x2="250" y2="210" />
//             <line x1="190" y1="170" x2="270" y2="170" />
//             <line x1="190" y1="190" x2="270" y2="190" />
            
//             <line x1="300" y1="150" x2="300" y2="210" />
//             <line x1="320" y1="150" x2="320" y2="210" />
//             <line x1="340" y1="150" x2="340" y2="210" />
//             <line x1="280" y1="170" x2="360" y2="170" />
//             <line x1="280" y1="190" x2="360" y2="190" />
            
//             <line x1="390" y1="150" x2="390" y2="210" />
//             <line x1="410" y1="150" x2="410" y2="210" />
//             <line x1="430" y1="150" x2="430" y2="210" />
//             <line x1="370" y1="170" x2="450" y2="170" />
//             <line x1="370" y1="190" x2="450" y2="190" />
            
//             <line x1="480" y1="150" x2="480" y2="210" />
//             <line x1="500" y1="150" x2="500" y2="210" />
//             <line x1="520" y1="150" x2="520" y2="210" />
//             <line x1="460" y1="170" x2="540" y2="170" />
//             <line x1="460" y1="190" x2="540" y2="190" />
            
//             <line x1="570" y1="150" x2="570" y2="210" />
//             <line x1="590" y1="150" x2="590" y2="210" />
//             <line x1="610" y1="150" x2="610" y2="210" />
//             <line x1="550" y1="170" x2="630" y2="170" />
//             <line x1="550" y1="190" x2="630" y2="190" />
            
//             {/* Support Structure */}
//             <line x1="140" y1="210" x2="120" y2="250" />
//             <line x1="230" y1="210" x2="210" y2="250" />
//             <line x1="320" y1="210" x2="300" y2="250" />
//             <line x1="410" y1="210" x2="390" y2="250" />
//             <line x1="500" y1="210" x2="480" y2="250" />
//             <line x1="590" y1="210" x2="570" y2="250" />
            
//             {/* Ground Base */}
//             <line x1="50" y1="250" x2="680" y2="250" strokeWidth="2" />
            
//             {/* Power Lines */}
//             <line x1="650" y1="150" x2="720" y2="120" strokeDasharray="3,3" />
//             <line x1="720" y1="120" x2="750" y2="100" strokeDasharray="3,3" />
            
//             {/* Sun */}
//             <circle cx="700" cy="80" r="25" strokeWidth="2" />
//             <line x1="675" y1="55" x2="680" y2="60" />
//             <line x1="720" y1="60" x2="725" y2="55" />
//             <line x1="675" y1="105" x2="680" y2="100" />
//             <line x1="720" y1="100" x2="725" y2="105" />
//             <line x1="650" y1="80" x2="655" y2="80" />
//             <line x1="745" y1="80" x2="750" y2="80" />
//             <line x1="700" y1="30" x2="700" y2="35" />
//             <line x1="700" y1="125" x2="700" y2="130" />
            
//             {/* Energy Flow Lines */}
//             <path d="M 140 180 Q 200 160 260 180 T 380 180 T 500 180 T 620 180" strokeDasharray="2,4" opacity="0.6" />
//             <path d="M 160 190 Q 220 170 280 190 T 400 190 T 520 190 T 640 190" strokeDasharray="2,4" opacity="0.4" />
//           </g>
//         </svg>
//       </div>
      
//       {/* Main Content */}
//       <div className="relative z-10">
//         <img
//           src={logo}
//           alt="App Logo"
//           className="w-40 mb-4"
//           loading="lazy"
//         />
//       </div>
//       <div className="w-full max-w-md p-8 border border-neutral-200 dark:border-neutral-700 rounded-lg bg-neutral-50 dark:bg-neutral-800 shadow-md relative z-10">
//         <Outlet />
//       </div>
//     </div>
//   );
// };

// export default HomeLayout;

import React from "react";
import { Outlet } from "react-router-dom";
import logo from "../assets/logo.png";

const HomeLayout: React.FC = () => {
  return (
    <div className="w-full min-h-dvh flex flex-col items-center justify-center gap-4 py-10 px-4 bg-neutral-100 dark:bg-neutral-900 relative overflow-hidden">
      {/* Solar Power System Background Vector */}
     <div className="absolute bottom-0 left-0 right-0 opacity-10 dark:opacity-20 pointer-events-none">
        <svg
          width="100%"
          height="300"
          viewBox="0 0 800 255"
          className="w-full h-auto"
          preserveAspectRatio="xMidYEnd slice"
        >
          {/* Solar Panels */}
          <g stroke="currentColor" strokeWidth="1.5" fill="none" className="text-neutral-600 dark:text-neutral-400">
            {/* Main Solar Panel Array */}
            <rect x="100" y="150" width="80" height="60" rx="4" />
            <rect x="190" y="150" width="80" height="60" rx="4" />
            <rect x="280" y="150" width="80" height="60" rx="4" />
            <rect x="370" y="150" width="80" height="60" rx="4" />
            <rect x="460" y="150" width="80" height="60" rx="4" />
            <rect x="550" y="150" width="80" height="60" rx="4" />
            
            {/* Panel Grid Lines */}
            <line x1="120" y1="150" x2="120" y2="210" />
            <line x1="140" y1="150" x2="140" y2="210" />
            <line x1="160" y1="150" x2="160" y2="210" />
            <line x1="100" y1="170" x2="180" y2="170" />
            <line x1="100" y1="190" x2="180" y2="190" />
            
            <line x1="210" y1="150" x2="210" y2="210" />
            <line x1="230" y1="150" x2="230" y2="210" />
            <line x1="250" y1="150" x2="250" y2="210" />
            <line x1="190" y1="170" x2="270" y2="170" />
            <line x1="190" y1="190" x2="270" y2="190" />
            
            <line x1="300" y1="150" x2="300" y2="210" />
            <line x1="320" y1="150" x2="320" y2="210" />
            <line x1="340" y1="150" x2="340" y2="210" />
            <line x1="280" y1="170" x2="360" y2="170" />
            <line x1="280" y1="190" x2="360" y2="190" />
            
            <line x1="390" y1="150" x2="390" y2="210" />
            <line x1="410" y1="150" x2="410" y2="210" />
            <line x1="430" y1="150" x2="430" y2="210" />
            <line x1="370" y1="170" x2="450" y2="170" />
            <line x1="370" y1="190" x2="450" y2="190" />
            
            <line x1="480" y1="150" x2="480" y2="210" />
            <line x1="500" y1="150" x2="500" y2="210" />
            <line x1="520" y1="150" x2="520" y2="210" />
            <line x1="460" y1="170" x2="540" y2="170" />
            <line x1="460" y1="190" x2="540" y2="190" />
            
            <line x1="570" y1="150" x2="570" y2="210" />
            <line x1="590" y1="150" x2="590" y2="210" />
            <line x1="610" y1="150" x2="610" y2="210" />
            <line x1="550" y1="170" x2="630" y2="170" />
            <line x1="550" y1="190" x2="630" y2="190" />
            
            {/* Support Structure */}
            <line x1="140" y1="210" x2="120" y2="250" />
            <line x1="230" y1="210" x2="210" y2="250" />
            <line x1="320" y1="210" x2="300" y2="250" />
            <line x1="410" y1="210" x2="390" y2="250" />
            <line x1="500" y1="210" x2="480" y2="250" />
            <line x1="590" y1="210" x2="570" y2="250" />
            
            {/* Ground Base */}
            <line x1="50" y1="250" x2="680" y2="250" strokeWidth="2" />
            
            {/* Power Lines */}
            <line x1="650" y1="150" x2="720" y2="120" strokeDasharray="3,3" />
            <line x1="720" y1="120" x2="750" y2="100" strokeDasharray="3,3" />
            
            {/* Sun */}
            <circle cx="700" cy="80" r="25" strokeWidth="2" />
            <line x1="675" y1="55" x2="680" y2="60" />
            <line x1="720" y1="60" x2="725" y2="55" />
            <line x1="675" y1="105" x2="680" y2="100" />
            <line x1="720" y1="100" x2="725" y2="105" />
            <line x1="650" y1="80" x2="655" y2="80" />
            <line x1="745" y1="80" x2="750" y2="80" />
            <line x1="700" y1="30" x2="700" y2="35" />
            <line x1="700" y1="125" x2="700" y2="130" />
            
            {/* Energy Flow Lines */}
            <path d="M 140 180 Q 200 160 260 180 T 380 180 T 500 180 T 620 180" strokeDasharray="2,4" opacity="0.6" />
            <path d="M 160 190 Q 220 170 280 190 T 400 190 T 520 190 T 640 190" strokeDasharray="2,4" opacity="0.4" />
          </g>
        </svg>
      </div>
      
      {/* Main Content */}
      <div className="relative z-10">
        <img
          src={logo}
          alt="App Logo"
          className="w-40 mb-4"
          loading="lazy"
        />
      </div>
      <div className="w-full max-w-md p-8 border border-neutral-200 dark:border-neutral-700 rounded-lg bg-neutral-50 dark:bg-neutral-800 shadow-md relative z-10">
        <Outlet />
      </div>
      <div className="text-center pt-2">
          <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
            <span>⚡</span>
            Powered by clean, renewable solar energy
            <span>☀️</span>
          </p>
        </div>
    </div>
  );
};

export default HomeLayout;