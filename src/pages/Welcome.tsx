import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { School } from '../types';
import { Button } from '../components/ui/button';
import { Rocket, Building2, Sparkles, ArrowRight, CheckCircle2, LogOut } from 'lucide-react';

interface WelcomeProps {
  school: School;
  onLogout: () => void;
}

const Welcome: React.FC<WelcomeProps> = ({ school, onLogout }) => {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 lg:p-12 overflow-hidden relative font-sans">
      {/* Background Image with Overlay */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-[10s] hover:scale-110"
        style={{ 
          backgroundImage: 'url("https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/school-background-30ab6e58-1778426480926.webp")',
        }}
      />
      <div className="absolute inset-0 bg-white/80 backdrop-blur-[2px] pointer-events-none" />
      
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-100 rounded-full blur-[120px] opacity-40 pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-100 rounded-full blur-[120px] opacity-40 pointer-events-none" />
      
      {/* Sign Out Button */}
      <div className="absolute top-6 right-6 z-20">
        <Button 
          variant="ghost" 
          onClick={onLogout}
          className="text-slate-600 hover:text-red-600 hover:bg-red-50/80 backdrop-blur-md rounded-xl transition-all font-semibold border border-white/50"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10 glass-card p-8 lg:p-16 rounded-[3rem]"
      >
        {/* Left Column - Content */}
        <div className="space-y-8 text-center lg:text-left">
          <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50/80 backdrop-blur-sm border border-blue-100 rounded-full text-blue-600 font-semibold text-sm">
            <Sparkles className="w-4 h-4" />
            <span>Successfully Connected</span>
          </motion.div>

          <motion.div variants={itemVariants} className="space-y-4">
            <h1 className="text-4xl lg:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Welcome to <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">{school.name}</span>
            </h1>
            <p className="text-lg lg:text-xl text-slate-600 max-w-xl mx-auto lg:mx-0">
              Your comprehensive school management dashboard is ready. Everything you need to manage students, teachers, and finance in one place.
            </p>
          </motion.div>

          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-white/60 backdrop-blur-md border border-white/80 shadow-sm rounded-2xl flex items-center gap-4">
              <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
                <Building2 className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="text-xs text-slate-500 font-medium">School Code</p>
                <p className="text-base font-bold text-slate-900 uppercase">{school.code}</p>
              </div>
            </div>
            <div className="p-4 bg-white/60 backdrop-blur-md border border-white/80 shadow-sm rounded-2xl flex items-center gap-4">
              <div className="bg-emerald-100 p-3 rounded-xl text-emerald-600">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="text-left">
                <p className="text-xs text-slate-500 font-medium">System Status</p>
                <p className="text-base font-bold text-slate-900">Active & Ready</p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={itemVariants} className="pt-4 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
            <Button 
              size="lg" 
              onClick={() => navigate('/dashboard')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 h-14 rounded-2xl text-lg font-bold shadow-lg shadow-blue-200 group transition-all duration-300"
            >
              Launch Dashboard
              <Rocket className="ml-2 w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
            </Button>
            <Button 
              variant="outline" 
              size="lg"
              onClick={() => navigate('/settings')}
              className="px-8 h-14 rounded-2xl text-lg font-semibold border-slate-200 bg-white/50 backdrop-blur-sm hover:bg-white/80 transition-all"
            >
              Configure Settings
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
          
          <motion.p variants={itemVariants} className="text-xs text-slate-400 italic">
            "{school.motto || 'Excellence in Learning'}"
          </motion.p>
        </div>

        {/* Right Column - Illustration */}
        <motion.div 
          variants={itemVariants}
          className="relative flex justify-center items-center"
        >
          <div className="absolute inset-0 bg-blue-100 rounded-full blur-[80px] opacity-20 animate-pulse pointer-events-none" />
          <motion.div
            animate={{ 
              y: [0, -20, 0],
            }}
            transition={{ 
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut"
            }}
            className="relative z-10 w-full max-w-[500px]"
          >
            <img 
              src="https://storage.googleapis.com/dala-prod-public-storage/generated-images/f8dd7bf2-0110-4217-a7f1-3a1567be4e68/welcome-school-illustration-cf14797f-1778425502449.webp" 
              alt="Welcome Illustration" 
              className="w-full h-auto drop-shadow-2xl rounded-3xl"
            />
          </motion.div>
          
          {/* Floating Elements */}
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-full blur-3xl opacity-20"
          />
          <motion.div 
            animate={{ rotate: -360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-0 left-0 w-32 h-32 bg-gradient-to-tr from-emerald-400 to-teal-500 rounded-full blur-3xl opacity-20"
          />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default Welcome;