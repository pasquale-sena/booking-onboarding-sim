import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, 
  MessageSquare, 
  ShieldCheck, 
  Activity, 
  User, 
  CheckCircle, 
  AlertCircle, 
  Terminal, 
  ChevronRight, 
  Star,
  MapPin,
  Clock,
  Briefcase,
  Wifi,
  Battery,
  Lock,
  RefreshCw,
  Send,
  Minimize2,
  Maximize2,
  X,
  Power
} from 'lucide-react';

/**
 * --- CONFIGURATION & BRANDING ---
 * Brand: Booking.com
 * Vibe: Futuristic AI-OS
 */
const BRAND = {
  bluePrimary: '#006b95',
  blueAction: '#003ce4',
  yellowAccent: '#ffb700',
  darkBg: '#0f172a', // Slate 900
  panelBg: 'rgba(30, 41, 59, 0.7)', // Glassmorphism
};

/**
 * --- DATA: SKILL AUDIT (PHASE 1) ---
 */
const AUDIT_QUESTIONS = [
  {
    id: 1,
    category: 'Empathy',
    question: "System Alert: Guest is shouting about a lost reservation. Heart rate elevated. Immediate protocol?",
    options: [
      { text: "Interrupt to get the Booking ID immediately.", scores: { empathy: 0, efficiency: 10 } },
      { text: "Mirror their tone to assert dominance.", scores: { empathy: -5, efficiency: 0 } },
      { text: "Acknowledge the distress first, then ask for details.", scores: { empathy: 10, efficiency: 5 } }
    ]
  },
  {
    id: 2,
    category: 'Policy',
    question: "Scenario: Non-Refundable booking. Guest has a medical emergency. System shows 'Strict Policy'.",
    options: [
      { text: "Reject refund immediately based on policy.", scores: { empathy: 0, efficiency: 10 } },
      { text: "Initiate 'Partner Outreach' to request a waiver.", scores: { empathy: 10, efficiency: 5 } },
      { text: "Process refund personally (Violation of protocol).", scores: { empathy: 5, efficiency: -10 } }
    ]
  },
  {
    id: 3,
    category: 'Tech',
    question: "Interface Error: You cannot see the guest's credit card details. They want to pay now.",
    options: [
      { text: "Ask them to read the full card number over chat.", scores: { empathy: 0, efficiency: 0, security: -10 } },
      { text: "Send the secure 'Payment Link' via the dashboard.", scores: { empathy: 5, efficiency: 10, security: 10 } },
      { text: "Transfer them to a manager.", scores: { empathy: 0, efficiency: -5 } }
    ]
  }
];

/**
 * --- DATA: SCENARIO (PHASE 2) ---
 * A simple state machine for the chat.
 */
const SCENARIO_NODES = {
  start: {
    message: "This is ridiculous. I've been at the front desk for 20 minutes. My room has no sea view. I paid for a SEA VIEW!",
    options: [
      { text: "I need your Booking ID to help.", next: "rude_response", style: "cold" },
      { text: "I am so sorry to hear that, Alex. That sounds incredibly frustrating after a long trip.", next: "calm_response", style: "empathetic" }
    ]
  },
  rude_response: {
    message: "Are you a robot? I just told you I'm waiting! My ID is 3345.221. Fix this or I'm calling my lawyer.",
    mood: "furious",
    options: [
      { text: "I have the ID. Checking now. Please hold.", next: "checking_logic", style: "neutral" },
      { text: "Sir, threats will not help expedite this process.", next: "fail_escalation", style: "aggressive" }
    ]
  },
  calm_response: {
    message: "Exactly! Thank you. I just want what I paid for. My ID is 3345.221.",
    mood: "calming",
    options: [
      { text: "Thank you, Alex. I'm pulling up the reservation now. Just a moment.", next: "checking_logic", style: "warm" }
    ]
  },
  checking_logic: {
    message: "(System: You check the reservation. The guest booked a 'Standard King', not 'Sea View'. The hotel is fully booked, except for one Suite.)",
    type: "system_thought",
    options: [
      { text: "You actually booked a Standard King, not Sea View. It's in your confirmation.", next: "guest_denial", style: "blunt" },
      { text: "I see the confusion. The confirmation shows 'Standard King', but let me see what we can do.", next: "solution_search", style: "collaborative" }
    ]
  },
  guest_denial: {
    message: "I know what I clicked! Your website is broken! I want a refund!",
    mood: "angry",
    options: [
      { text: "I can call the hotel to see if they can move you, but there might be a cost.", next: "solution_search", style: "recovery" }
    ]
  },
  solution_search: {
    message: "(Hotel Partner on Line): 'We have a Junior Suite available, but it's $50 extra for the night. We can waive the fee if you authorize it.'",
    type: "partner_call",
    options: [
      { text: "Alex, great news. I spoke to the hotel. They have a Suite available for you at no extra cost.", next: "success", style: "hero" },
      { text: "They have a room, but you'll need to pay $50 upgrade fee.", next: "fail_fee", style: "bureaucratic" }
    ]
  },
  fail_escalation: {
    message: "That's it. I'm hanging up and posting this chat on Twitter.",
    isEnd: true,
    success: false,
    feedback: "Avoid correcting an angry guest's behavior. Focus on the solution."
  },
  fail_fee: {
    message: "Unbelievable. Fine, I'll pay it, but I'm leaving a 1-star review.",
    isEnd: true,
    success: false, // Partial success technically, but bad for onboarding
    feedback: "You missed an opportunity to 'Wow' the customer. Agents have a discretionary budget for small waivers."
  },
  success: {
    message: "Really? Wow. Okay, that... that actually makes up for it. Thank you so much.",
    isEnd: true,
    success: true,
    feedback: "Perfect execution. You de-escalated, empathized, and used your agent autonomy to solve the problem."
  }
};

/**
 * --- COMPONENT: START SCREEN ---
 */
const StartScreen = ({ onStart }) => (
  <div className="h-full flex flex-col items-center justify-center p-6 text-center animate-in zoom-in duration-500 relative z-30">
    <div className="w-24 h-24 rounded-full bg-[#006b95] flex items-center justify-center mb-8 shadow-[0_0_30px_rgba(0,107,149,0.5)]">
      <div className="text-white font-bold text-4xl">B.</div>
    </div>
    
    <h1 className="text-4xl md:text-6xl font-bold text-white mb-4 tracking-tight">
      AI.Onboarding<span className="text-[#ffb700]">.OS</span>
    </h1>
    
    <p className="text-blue-200/80 max-w-md text-lg mb-10 font-light leading-relaxed">
      Welcome, Agent. Initialize your neural link to begin the adaptive simulation training module.
    </p>

    <button 
      onClick={onStart}
      className="group relative px-8 py-4 bg-[#003ce4] hover:bg-blue-600 text-white rounded-lg font-bold text-lg shadow-lg shadow-blue-900/50 transition-all hover:scale-105 overflow-hidden"
    >
      <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"></div>
      <span className="flex items-center gap-3">
        <Power size={20} /> INITIALIZE SYSTEM
      </span>
    </button>

    <div className="mt-12 text-xs font-mono text-slate-500 uppercase tracking-widest">
      Secure Connection v2.4.0
    </div>
  </div>
);

/**
 * --- COMPONENT: BOOT SEQUENCE ---
 */
const BootSequence = ({ onComplete }) => {
  const [lines, setLines] = useState([]);
  
  useEffect(() => {
    const bootText = [
      "INITIALIZING B.OS KERNEL...",
      "LOADING NEURAL MODULES [OK]",
      "CONNECTING TO GLOBAL CS NETWORK...",
      "ESTABLISHING SECURE LINK...",
      "USER AUTHENTICATED: NEW_HIRE_01",
      "SYSTEM READY."
    ];
    
    let delay = 0;
    bootText.forEach((line, index) => {
      delay += Math.random() * 500 + 200;
      setTimeout(() => {
        setLines(prev => [...prev, line]);
        if (index === bootText.length - 1) {
          setTimeout(onComplete, 1000);
        }
      }, delay);
    });
  }, [onComplete]);

  return (
    <div className="h-full flex flex-col justify-end p-10 font-mono text-sm md:text-base bg-black text-green-500">
      {lines.map((l, i) => (
        <div key={i} className="mb-2">
          <span className="opacity-50 mr-2">{`>`}</span>
          {l}
        </div>
      ))}
      <div className="animate-pulse">_</div>
    </div>
  );
};

/**
 * --- COMPONENT: SKILL AUDIT ---
 */
const SkillAudit = ({ onComplete }) => {
  const [index, setIndex] = useState(0);
  const [scores, setScores] = useState({ empathy: 0, efficiency: 0 });

  const handleChoice = (points) => {
    const newScores = {
      empathy: scores.empathy + (points.empathy || 0),
      efficiency: scores.efficiency + (points.efficiency || 0)
    };
    setScores(newScores);

    if (index < AUDIT_QUESTIONS.length - 1) {
      setIndex(index + 1);
    } else {
      onComplete(newScores);
    }
  };

  const q = AUDIT_QUESTIONS[index];

  return (
    <div className="h-full flex flex-col items-center justify-center p-6 max-w-2xl mx-auto animate-in fade-in duration-700">
      <div className="w-full mb-8 flex items-center justify-between text-blue-300 font-mono text-xs uppercase tracking-widest border-b border-blue-500/30 pb-2">
        <span>Diagnostic_Mode</span>
        <span>Seq: 0{index + 1} / 0{AUDIT_QUESTIONS.length}</span>
      </div>

      <div className="bg-slate-800/80 border border-blue-500/20 p-8 rounded-xl backdrop-blur-md shadow-2xl w-full">
        <div className="flex items-center gap-3 mb-6 text-yellow-400">
          <Activity size={24} />
          <h2 className="text-xl font-bold font-sans">Assessment Protocol</h2>
        </div>
        
        <p className="text-lg text-slate-200 mb-8 font-light leading-relaxed">
          {q.question}
        </p>

        <div className="space-y-3">
          {q.options.map((opt, i) => (
            <button
              key={i}
              onClick={() => handleChoice(opt.scores)}
              className="group w-full text-left p-4 rounded-lg bg-blue-900/20 border border-blue-500/10 hover:bg-blue-600/20 hover:border-blue-400 hover:shadow-[0_0_15px_rgba(0,107,149,0.3)] transition-all duration-200 flex items-center justify-between"
            >
              <span className="text-slate-300 group-hover:text-white font-sans">{opt.text}</span>
              <ChevronRight className="opacity-0 group-hover:opacity-100 text-yellow-400 transition-opacity" size={16}/>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * --- COMPONENT: SIMULATION (CHAT) ---
 */
const Simulation = ({ userProfile, onComplete }) => {
  const [currentNodeId, setCurrentNodeId] = useState('start');
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [simState, setSimState] = useState('active'); // active, success, fail
  
  const bottomRef = useRef(null);

  // Initialize
  useEffect(() => {
    addMessage('customer', SCENARIO_NODES['start'].message);
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const addMessage = (sender, text, type = 'text') => {
    setMessages(prev => [...prev, { id: Date.now(), sender, text, type }]);
  };

  const handleOption = (option) => {
    // 1. Add User Message
    addMessage('agent', option.text);
    
    // 2. Transition State
    const nextNode = SCENARIO_NODES[option.next];
    setCurrentNodeId(option.next);
    setIsTyping(true);

    // 3. AI Delay & Response
    setTimeout(() => {
      setIsTyping(false);
      
      if (nextNode.type === 'system_thought') {
        addMessage('system', nextNode.message, 'thought');
      } else if (nextNode.type === 'partner_call') {
        addMessage('system', nextNode.message, 'call');
      } else {
        addMessage('customer', nextNode.message);
      }

      // Check if end
      if (nextNode.isEnd) {
        setSimState(nextNode.success ? 'success' : 'fail');
        setTimeout(() => onComplete(nextNode), 2000);
      }
    }, 1500);
  };

  const currentNode = SCENARIO_NODES[currentNodeId];
  const isHardMode = userProfile.empathy > 15; // If skilled, less help

  return (
    <div className="flex h-full w-full gap-4 p-2 md:p-6 overflow-hidden">
      
      {/* LEFT: HUD / AI COACH */}
      <div className="hidden md:flex flex-col w-1/4 gap-4 animate-in slide-in-from-left-4 duration-700">
        <div className="bg-slate-800/60 border-l-2 border-yellow-400 p-4 rounded-r-lg backdrop-blur">
          <div className="flex items-center gap-2 mb-2 text-yellow-400 font-bold text-xs uppercase">
            <Cpu size={14} /> AI Coach
          </div>
          {isHardMode ? (
            <p className="text-xs text-slate-400 font-mono leading-relaxed">
              [AUTONOMOUS MODE ACTIVE] <br/>
              User Empathy Scan: HIGH. <br/>
              Guidance: MINIMAL. <br/>
              Trust your instincts, Agent.
            </p>
          ) : (
             <div className="space-y-2">
               <p className="text-xs text-blue-200 font-mono">
                 [GUIDED MODE ACTIVE]
               </p>
               <div className="bg-blue-900/30 p-2 rounded border border-blue-500/20">
                 <p className="text-xs text-slate-300">
                   <span className="text-blue-400 font-bold">Hint:</span> This customer is categorized as "Expressive/Emotional". Validating their feelings will reduce call time by approx 40%.
                 </p>
               </div>
             </div>
          )}
        </div>

        <div className="flex-1 bg-slate-800/40 rounded-lg p-4 border border-white/5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
             <div className="w-12 h-12 rounded-full bg-slate-700 flex items-center justify-center font-bold text-slate-400 border border-white/10">
               AJ
             </div>
             <div>
               <div className="text-white font-bold text-sm">Alex Jensen</div>
               <div className="text-blue-400 text-xs flex items-center gap-1"><Star size={10} fill="currentColor"/> Genius Lvl 3</div>
             </div>
          </div>
          <div className="h-px w-full bg-white/10"></div>
          <div className="space-y-3 text-xs text-slate-400 font-mono">
            <div className="flex justify-between"><span>BOOKING ID</span> <span className="text-white">3345.221</span></div>
            <div className="flex justify-between"><span>STATUS</span> <span className="text-green-400">CONFIRMED</span></div>
            <div className="flex justify-between"><span>VALUE</span> <span className="text-white">$1,240.00</span></div>
          </div>
        </div>
      </div>

      {/* CENTER: CHAT INTERFACE */}
      <div className="flex-1 flex flex-col bg-slate-100 rounded-xl overflow-hidden shadow-2xl relative animate-in zoom-in-95 duration-500">
        
        {/* Header */}
        <div className="bg-white h-14 border-b border-slate-200 flex items-center justify-between px-6 shadow-sm z-10">
          <div className="flex items-center gap-3">
            <div className={`w-2 h-2 rounded-full ${simState === 'active' ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></div>
            <span className="font-bold text-slate-700 text-sm">Live Support: Ticket #9902</span>
          </div>
          <div className="flex gap-4 text-slate-400">
            <Minimize2 size={16} />
            <Maximize2 size={16} />
            <X size={16} />
          </div>
        </div>

        {/* Chat Stream */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50 relative">
          <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none" 
               style={{backgroundImage: 'radial-gradient(#006b95 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
          </div>

          {messages.map((msg) => (
            <div key={msg.id} className={`flex w-full ${msg.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
              
              {/* System/Thought Bubble */}
              {msg.type === 'thought' || msg.type === 'call' ? (
                 <div className="w-full max-w-lg mx-auto my-4 text-center">
                   <div className="inline-block px-4 py-2 bg-yellow-100 text-yellow-800 rounded-full text-xs font-bold border border-yellow-200 shadow-sm flex items-center justify-center gap-2">
                     {msg.type === 'call' ? <Wifi size={12}/> : <Cpu size={12}/>}
                     {msg.text}
                   </div>
                 </div>
              ) : (
                /* Standard Message */
                <div className={`max-w-[85%] md:max-w-[70%] p-4 rounded-2xl shadow-sm text-sm leading-relaxed ${
                  msg.sender === 'agent' 
                    ? 'bg-[#006b95] text-white rounded-tr-sm' 
                    : 'bg-white text-slate-700 border border-slate-200 rounded-tl-sm'
                }`}>
                  {msg.text}
                </div>
              )}
            </div>
          ))}

          {isTyping && (
             <div className="flex justify-start w-full">
               <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-200 shadow-sm flex gap-1 items-center h-10">
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce"></div>
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-100"></div>
                 <div className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce delay-200"></div>
               </div>
             </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input Controls */}
        <div className="bg-white p-4 md:p-6 border-t border-slate-200 z-10">
           {currentNode && !currentNode.isEnd && !isTyping ? (
             <div className="grid grid-cols-1 gap-3">
               <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">Suggested Responses (AI Generated)</p>
               {currentNode.options.map((opt, i) => (
                 <button 
                  key={i} 
                  onClick={() => handleOption(opt)}
                  className="w-full text-left p-3 md:p-4 rounded-lg border border-slate-200 hover:border-[#003ce4] hover:bg-blue-50 transition-all duration-200 text-slate-700 text-sm font-medium flex items-center justify-between group"
                 >
                   {opt.text}
                   <Send size={14} className="opacity-0 group-hover:opacity-100 text-[#003ce4] transition-opacity" />
                 </button>
               ))}
             </div>
           ) : (
             <div className="h-16 flex items-center justify-center text-slate-400 text-xs italic bg-slate-50 rounded-lg border border-dashed border-slate-300">
               {currentNode?.isEnd ? 'Session Ended' : 'Customer is typing...'}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

/**
 * --- COMPONENT: DEBRIEF (RESULTS) ---
 */
const Debrief = ({ result, userProfile }) => {
  return (
    <div className="h-full flex flex-col items-center justify-center p-6 text-center animate-in zoom-in duration-500">
      <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-2xl ${result.success ? 'bg-green-500 shadow-green-500/50' : 'bg-red-500 shadow-red-500/50'}`}>
        {result.success ? <CheckCircle size={48} className="text-white"/> : <AlertCircle size={48} className="text-white"/>}
      </div>

      <h1 className="text-3xl md:text-5xl font-bold text-white mb-4 font-sans">
        {result.success ? "Objective Complete" : "Simulation Failed"}
      </h1>
      
      <p className="text-slate-300 max-w-lg text-lg mb-8 leading-relaxed">
        {result.feedback}
      </p>

      <div className="grid grid-cols-2 gap-4 w-full max-w-md mb-8">
        <div className="bg-slate-800/50 p-4 rounded-xl border border-white/10 backdrop-blur">
          <div className="text-blue-400 text-xs uppercase font-bold mb-1">Empathy</div>
          <div className="text-white text-2xl font-mono">{userProfile.empathy > 10 ? 'HIGH' : 'LOW'}</div>
        </div>
        <div className="bg-slate-800/50 p-4 rounded-xl border border-white/10 backdrop-blur">
          <div className="text-yellow-400 text-xs uppercase font-bold mb-1">Outcome</div>
          <div className="text-white text-2xl font-mono">{result.success ? 'RESOLVED' : 'ESCALATED'}</div>
        </div>
      </div>

      <button 
        onClick={() => window.location.reload()}
        className="px-8 py-3 bg-[#003ce4] hover:bg-blue-600 text-white rounded-lg font-bold shadow-lg shadow-blue-900/50 transition-all hover:scale-105 flex items-center gap-2"
      >
        <RefreshCw size={18} /> Reboot System
      </button>
    </div>
  );
};

/**
 * --- MAIN APP ORCHESTRATOR ---
 */
export default function OnboardingApp() {
  const [phase, setPhase] = useState('start'); // start, boot, audit, processing, sim, debrief
  const [userProfile, setUserProfile] = useState({ empathy: 0, efficiency: 0 });
  const [simResult, setSimResult] = useState(null);

  // Phase Transition Logic
  const handleBootComplete = () => setPhase('audit');
  
  const handleAuditComplete = (scores) => {
    setUserProfile(scores);
    setPhase('processing');
    // Fake processing time
    setTimeout(() => setPhase('sim'), 2500);
  };

  const handleSimComplete = (resultNode) => {
    setSimResult(resultNode);
    setPhase('debrief');
  };

  return (
    <div className="w-full h-screen bg-slate-900 overflow-hidden relative font-sans selection:bg-yellow-400 selection:text-blue-900">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@300;400;600;700;800&family=JetBrains+Mono:wght@400;700&display=swap');
        body { font-family: 'Nunito Sans', sans-serif; }
        .font-mono { font-family: 'JetBrains Mono', monospace; }
        
        /* CRT Scanline Effect */
        .scanline {
          width: 100%;
          height: 100px;
          z-index: 10;
          background: linear-gradient(0deg, rgba(0,0,0,0) 0%, rgba(255, 183, 0, 0.05) 50%, rgba(0,0,0,0) 100%);
          opacity: 0.1;
          position: absolute;
          bottom: 100%;
          animation: scanline 10s linear infinite;
          pointer-events: none;
        }
        @keyframes scanline {
          0% { bottom: 100%; }
          100% { bottom: -100%; }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>

      {/* Background Decor */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-900/40 via-slate-900 to-slate-900 pointer-events-none"></div>
      <div className="scanline"></div>

      {/* Main Container */}
      <div className="relative z-20 h-full flex flex-col">
        
        {/* Global Header - Hidden during Start/Boot */}
        {phase !== 'start' && phase !== 'boot' && (
          <header className="h-16 border-b border-white/10 flex items-center justify-between px-6 bg-slate-900/80 backdrop-blur-md">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded bg-[#006b95] flex items-center justify-center text-white font-bold text-lg">B.</div>
              <span className="font-bold text-white tracking-wide">Onboarding<span className="text-[#ffb700]">.OS</span></span>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono text-blue-300/60">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                NET: SECURE
              </div>
              <div>USR: TRAINEE</div>
            </div>
          </header>
        )}

        {/* Content Area */}
        <main className="flex-grow relative overflow-hidden">
          {phase === 'start' && <StartScreen onStart={() => setPhase('boot')} />}
          
          {phase === 'boot' && <BootSequence onComplete={handleBootComplete} />}
          
          {phase === 'audit' && <SkillAudit onComplete={handleAuditComplete} />}
          
          {phase === 'processing' && (
            <div className="h-full flex flex-col items-center justify-center text-blue-400 font-mono space-y-4">
              <RefreshCw size={40} className="animate-spin text-[#ffb700]" />
              <div className="animate-pulse">ANALYZING NEURAL INPUTS...</div>
              <div className="text-xs text-slate-500">Optimizing Simulation Parameters</div>
            </div>
          )}

          {phase === 'sim' && <Simulation userProfile={userProfile} onComplete={handleSimComplete} />}
          
          {phase === 'debrief' && <Debrief result={simResult} userProfile={userProfile} />}
        </main>
      </div>
    </div>
  );
}