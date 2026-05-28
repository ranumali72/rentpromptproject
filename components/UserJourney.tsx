"use client";
import React, { useState, useEffect } from "react";
import { SpaceModal } from "@/components/SpaceModal";
import { useForm, SubmitHandler } from "react-hook-form";
import { toast } from "sonner";
import { User } from "@/server/payload-types";
import { useRouter } from "next/navigation";
import axios from "axios";
import debounce from "lodash.debounce";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User as UserIcon, 
  Building2, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  ArrowLeft,
  Sparkles,
  Briefcase,
  Cpu,
  Palette,
  Code2,
  PenTool,
  Search,
  GraduationCap,
  Loader2
} from "lucide-react";
import { cn } from "@/lib/utils"; // Assuming basic utils exist, otherwise I'll mock it or use inline

// --- Data Constants ---
const User_Interests = [
  { label: "Prompt Engineering", value: "prompt engineering", icon: Cpu },
  { label: "Content Creation", value: "content creation", icon: Palette },
  { label: "Assets", value: "assets", icon: Briefcase },
  { label: "AI Applications", value: "ai applications", icon: Code2 },
  { label: "Learning", value: "learning and courses", icon: GraduationCap },
  { label: "Blogs", value: "blogs", icon: PenTool },
  { label: "Bounties", value: "bounties", icon: Search },
];

const Professions = [
  { value: "engineer", label: "Engineer", icon: Code2 },
  { value: "artist", label: "Artist", icon: Palette },
  { value: "content creator", label: "Content Creator", icon: PenTool },
  { value: "designer", label: "Designer", icon: Palette },
  { value: "developer", label: "Developer", icon: Code2 },
  { value: "marketer", label: "Marketer", icon: Briefcase },
  { value: "researcher", label: "Researcher", icon: Search },
  { value: "teacher", label: "Teacher", icon: GraduationCap },
  { value: "other", label: "Other", icon: UserIcon },
];

const EnterpriseFeatures = [
  { name: "Create Bounties", link: "https://rentprompts.ai/bounties", desc: "Challenge the community" },
  { name: "Build AI Apps", link: "/dashboard", desc: "Private or Public tools" },
  { name: "Affiliate Program", link: "/community", desc: "Grow with us" },
  { name: "Custom Solutions", link: "/services#write-to-us", desc: "Tailored services" },
];

interface UserJourneyProps {
  isModalOpen: boolean;
  setIsModalOpen: any;
  user: User | null;
}

type FormData = {
  user_name: string;
  userType: string;
  profession: string;
  otherProfession?: string;
  interests: string[];
  over18: boolean;
};

  // --- Animations ---
  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 50 : -50,
      opacity: 0,
      scale: 0.95,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 50 : -50,
      opacity: 0,
      scale: 0.95,
    }),
  };

  const backgroundVariants = {
    animate: {
      backgroundPosition: ['0% 0%', '100% 100%'],
      transition: {
        duration: 20,
        ease: "linear",
        repeat: Infinity,
        repeatType: "reverse" as const
      }
    }
  };

  const UserJourney = ({ isModalOpen, setIsModalOpen, user }: UserJourneyProps) => {
    // ... [State remains same] ...
    const [step, setStep] = useState(1);
    const [direction, setDirection] = useState(0); 
    const [username, setUsername] = useState("");
    const [usernameExists, setUsernameExists] = useState(false);
    const [checkingUsername, setCheckingUsername] = useState(false);
    const [loading, setLoading] = useState<boolean>(false);
    
    // Selection States
    const [selectedUserType, setSelectedUserType] = useState<"individual" | "enterprise">("individual");
    const [selectedProfession, setSelectedProfession] = useState("");
    const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  
    const router = useRouter();
    const { register, handleSubmit, formState: { errors }, setValue, watch, clearErrors } = useForm<FormData>({
      defaultValues: {
        userType: "individual",
        interests: []
      }
    });

    // ... [Logic Hooks remain same] ...
    const totalSteps = 3;
    const progressPercentage = ((step - 1) / (totalSteps -1)) * 100;
  
    const watchedUsername = watch("user_name");
  
    useEffect(() => {
      if (watchedUsername) {
        setUsername(watchedUsername);
        clearErrors("user_name");
        debouncedCheck(watchedUsername);
      }
    }, [watchedUsername, clearErrors]);

    // ... [API Functions remain same] ...
    const checkUsernameExists = async (user_name: string) => {
      try {
        const { data } = await axios.post(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/check-username`,
          { user_name }
        );
        return data.success === false; 
      } catch (error) {
        console.error("Error checking username:", error);
        return false;
      }
    };
  
    const debouncedCheck = debounce(async (name) => {
      if (!name || name.length < 4) return;
      setCheckingUsername(true);
      const exists = await checkUsernameExists(name);
      setUsernameExists(exists);
      setCheckingUsername(false);
    }, 500);

    const markOnboardingComplete = async () => {
      try {
        await axios.post(
          `${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/update-onboarding-status`,
          {},
          { withCredentials: true }
        );
      } catch (e) { console.error("Mark complete failed", e); }
    };

    // ... [Handlers remain same] ...
    const handlePropChange = (key: keyof FormData, value: any) => {
      setValue(key, value);
      if (key === 'profession') setSelectedProfession(value);
    };
  
    const toggleInterest = (val: string) => {
      const current = selectedInterests;
      const next = current.includes(val) ? current.filter(i => i !== val) : [...current, val];
      setSelectedInterests(next);
      setValue('interests', next);
    };

    const nextStep = () => {
      if (step < 3) {
        setDirection(1);
        setStep(s => s + 1);
      }
    };
  
    const prevStep = () => {
      if (step > 1) {
        setDirection(-1);
        setStep(s => s - 1);
      }
    };

    const onSubmit: SubmitHandler<FormData> = async (formData) => {
      setLoading(true);
      try {
        const payload = {
          user_name: formData.user_name,
          userType: "individual",
          genInfo: {
            profession: formData.profession === 'other' ? formData.otherProfession : formData.profession,
            interests: formData.interests
          },
          over18: formData.over18
        };
  
        const req = await fetch(`${process.env.NEXT_PUBLIC_PAYLOAD_SERVER_URL}/api/users/${user?.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify(payload),
        });
  
        const res = await req.json();
        if (res.message === "Updated successfully.") {
          await markOnboardingComplete();
          toast.success("Account setup successfully, Welcome to RentPrompts.");
          setIsModalOpen(false);
        }
      } catch (err) {
        toast.error("Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    const handleSkip = async () => {
      if (step < totalSteps) {
        // Move to the next step
        setDirection(1);
        setStep(s => s + 1);
      } else {
        // On last step, skip closes the modal
        await markOnboardingComplete();
        toast.success("You can complete your profile later!");
        setIsModalOpen(false);
      }
    };

  // --- Step Components (Refined & Compact) ---

  const StepOne = () => (
    <div className="space-y-4 py-2">
      <div className="text-center space-y-2">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="inline-block p-2 rounded-full bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/5 mb-2 shadow-[0_0_15px_rgba(99,102,241,0.3)]"
        >
          <Sparkles className="h-6 w-6 text-indigo-400" />
        </motion.div>
        <h2 className="text-2xl font-bold bg-gradient-to-b from-white to-gray-400 bg-clip-text text-transparent tracking-tight">
          Claim Your Identity
        </h2>
        <p className="text-xs text-gray-400 font-light max-w-xs mx-auto">
          Your handle is your brand. Make it memorable.
        </p>
      </div>

      <div className="space-y-3">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none z-10">
            <span className="text-gray-400 font-medium text-base">@</span>
          </div>
          <input
            type="text"
            className={cn(
              "w-full bg-black/20 backdrop-blur-xl border border-white/10 rounded-xl py-3 pl-8 pr-10 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all text-base shadow-inner",
              errors.user_name ? "border-red-500/50 focus:border-red-500 focus:ring-red-500/20" : ""
            )}
            placeholder="username"
            {...register("user_name", {
              required: "Username is required",
              minLength: { value: 4, message: "Min 4 chars" },
              validate: () => !usernameExists || "Username taken"
            })}
          />
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center z-10">
            {checkingUsername && <div className="animate-spin h-4 w-4 border-2 border-indigo-500 rounded-full border-t-transparent"/>}
            {!checkingUsername && username.length >= 4 && !usernameExists && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                <CheckCircle2 className="h-5 w-5 text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.5)]" />
              </motion.div>
            )}
            {!checkingUsername && usernameExists && (
               <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                 <XCircle className="h-5 w-5 text-red-400 drop-shadow-[0_0_8px_rgba(248,113,113,0.5)]" />
               </motion.div>
            )}
          </div>
        </div>
        
        <div className="h-4 pl-1">
          {errors.user_name && <p className="text-[10px] text-red-400 font-medium">{errors.user_name.message}</p>}
          {usernameExists && <p className="text-[10px] text-red-400 font-medium">This username is already taken.</p>}
        </div>

        <motion.label 
          whileHover={{ scale: 1.01, backgroundColor: "rgba(255,255,255,0.08)" }}
          whileTap={{ scale: 0.99 }}
          className="flex items-center gap-3 p-3 rounded-xl border border-white/5 bg-white/5 cursor-pointer transition-colors select-none"
        >
          <div className="relative flex items-center">
            <input 
              type="checkbox" 
              {...register("over18", { required: true })} 
              className="peer appearance-none w-4 h-4 rounded border-2 border-gray-600 checked:bg-indigo-500 checked:border-indigo-500 transition-colors"
            />
             <CheckCircle2 className="absolute h-4 w-4 text-white opacity-0 peer-checked:opacity-100 pointer-events-none transition-opacity" />
          </div>
          <span className="text-xs text-gray-300 font-medium">I confirm I am 18 years or older</span>
        </motion.label>
      </div>
    </div>
  );

  const StepTwo = () => (
    <div className="space-y-4 py-1">
       <div className="text-center space-y-1">
        <h2 className="text-xl font-bold text-white">Your Role</h2>
        <p className="text-xs text-gray-400">What best describes you?</p>
      </div>
      
      <div className="space-y-4">
         <div className="space-y-2">
           <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
             {Professions.map((prof) => {
               const isSelected = selectedProfession === prof.value;
               return (
               <motion.div
                 key={prof.value}
                 onClick={() => handlePropChange('profession', prof.value)}
                 whileHover={{ scale: 1.02 }}
                 whileTap={{ scale: 0.98 }}
                 className={cn(
                    "cursor-pointer flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all duration-300 relative overflow-hidden h-16",
                    isSelected
                      ? "bg-indigo-600 border-indigo-500 shadow-[0_0_15px_rgba(79,70,229,0.3)]" 
                      : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:border-white/20"
                 )}
               >
                 {isSelected && (
                   <motion.div 
                     layoutId="role-glow" 
                     className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20" 
                     initial={false} 
                     transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} 
                   />
                 )}
                 <prof.icon className={cn("h-5 w-5 mb-1.5 z-10 transition-colors", isSelected ? "text-white" : "text-gray-400")} />
                 <span className={cn("text-[10px] font-semibold z-10 transition-colors leading-tight", isSelected ? "text-white" : "text-gray-400")}>{prof.label}</span>
               </motion.div>
             )})}
           </div>
           
           <AnimatePresence>
           {selectedProfession === 'other' && (
             <motion.div
               initial={{ opacity: 0, height: 0, marginTop: 0 }}
               animate={{ opacity: 1, height: 'auto', marginTop: 8 }}
               exit={{ opacity: 0, height: 0, marginTop: 0 }}
             >
               <input
                 type="text"
                 placeholder="What is your role?"
                 className="w-full bg-white/5 border border-white/10 rounded-lg p-2 text-xs text-white focus:border-indigo-500 outline-none backdrop-blur-sm"
                 {...register('otherProfession')}
               />
             </motion.div>
           )}
           </AnimatePresence>
         </div>
      </div>
    </div>
  );

  const StepThree = () => (
    <div className="space-y-4 py-1">
       <div className="text-center space-y-1">
        <h2 className="text-xl font-bold text-white">Your Interests</h2>
        <p className="text-xs text-gray-400">What are you here to see?</p>
      </div>

       <div className="space-y-2">
         <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
           {User_Interests.map((interest) => {
             const isSelected = selectedInterests.includes(interest.value);
             return (
             <motion.div
               key={interest.value}
               onClick={() => toggleInterest(interest.value)}
               whileHover={{ scale: 1.02 }}
               whileTap={{ scale: 0.98 }}
               className={cn(
                 "cursor-pointer flex flex-col items-center justify-center p-2 rounded-xl border text-center transition-all duration-300 relative overflow-hidden h-16",
                 isSelected
                   ? "bg-indigo-600 border-indigo-500 shadow-[0_0_15px_rgba(168,85,247,0.3)]" 
                   : "bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:border-white/20"
               )}
             >
               {isSelected && (
                 <motion.div 
                   layoutId="interest-glow" 
                   className="absolute inset-0 bg-gradient-to-tr from-indigo-500/20 to-purple-500/20" 
                   initial={false} 
                   transition={{ type: "spring", bounce: 0.2, duration: 0.6 }} 
                 />
               )}
               <interest.icon className={cn("h-5 w-5 mb-1.5 z-10 transition-colors", isSelected ? "text-white" : "text-gray-400")} />
               <span className={cn("text-[10px] font-semibold z-10 transition-colors leading-tight", isSelected ? "text-white" : "text-gray-400")}>{interest.label}</span>
             </motion.div>
           )})}
         </div>
       </div>
    </div>
  );

  const canNext = () => {
    if (step === 1) return username.length >= 4 && !usernameExists && !checkingUsername && watch('over18');
    return true; 
  };
  const isLastStep = step === 3;

  return (
    <SpaceModal
      title="" 
      description=""
      isOpen={isModalOpen}
      onClose={() => {}} 
      component="UserJourney"
    >
      <div className="relative w-full max-w-lg mx-auto overflow-hidden flex flex-col h-auto max-h-[85vh] z-10">
        
        {/* Animated Background Blobs */}
        <div className="absolute top-[-50%] left-[-50%] w-[200%] h-[200%] bg-[radial-gradient(circle_at_50%_50%,rgba(76,29,149,0.15),transparent_60%)] animate-pulse pointer-events-none z-[-1]" />
        
        {/* Header */}
        <div className="mb-4 pt-2 px-4">
           <div className="flex justify-between items-center mb-2">
             <div className="flex items-center gap-2">
               <span className="flex items-center justify-center w-5 h-5 rounded-full bg-white/10 text-[9px] font-bold text-white border border-white/10">
                 {step}
               </span>
               <span className="text-[10px] font-medium text-gray-400 uppercase tracking-widest">Step {step}/3</span>
             </div>
             <button 
               onClick={handleSkip}
               className="group flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 hover:bg-white/10 transition-all text-[10px] font-medium text-gray-400 hover:text-white"
             >
               Skip
               <ArrowRight className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" />
             </button>
           </div>
           
           <div className="h-1 w-full bg-black/40 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
             <motion.div 
               className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]"
               initial={{ width: "0%" }}
               animate={{ width: `${progressPercentage}%` }}
               transition={{ duration: 0.6, ease: "easeOut" }}
             />
           </div>
        </div>

        {/* Content */}
        <div className="flex-1 px-4 relative overflow-visible">
           <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={step}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 260, damping: 25 }}
                className="h-full"
              >
                 {step === 1 && StepOne()}
                 {step === 2 && StepTwo()}
                 {step === 3 && StepThree()}
              </motion.div>
           </AnimatePresence>
        </div>

        {/* Footer */}
        <div className="p-4 mt-auto flex justify-between items-center bg-gradient-to-t from-black/80 to-transparent pt-6">
           <button
             onClick={prevStep}
             disabled={step === 1}
             className={cn(
               "flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all",
               step === 1 && "opacity-0 pointer-events-none"
             )}
           >
             <ArrowLeft className="h-3.5 w-3.5" />
             <span>Back</span>
           </button>

           <motion.button
             whileHover={{ scale: 1.02 }}
             whileTap={{ scale: 0.98 }}
             onClick={isLastStep ? handleSubmit(onSubmit) : nextStep}
             disabled={!canNext() || loading}
             className={cn(
               "flex items-center gap-2 px-6 py-2.5 rounded-xl font-bold text-white shadow-lg transition-all text-sm",
               !canNext() || loading
                ? "bg-primary/50 text-gray-500 cursor-not-allowed border border-white/5"
                : isLastStep 
                   ? "bg-gradient-to-r from-green-500 to-emerald-600 shadow-green-500/20 hover:shadow-green-500/40 border border-green-500/50" 
                   : "bg-primary shadow-primary/20 hover:shadow-primary/40 border border-primary/50"
             )}
           >
             {loading ? <Loader2 className="spin-animation h-4 w-4" /> : (
                <>
                  <span>{isLastStep ? "Complete" : "Continue"}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
             )}
           </motion.button>
        </div>
      </div>
    </SpaceModal>
  );
};

export default UserJourney;
