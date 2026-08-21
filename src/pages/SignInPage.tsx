import { SignIn } from "@clerk/clerk-react";

export default function SignInPage() {
  return (
    <div className="min-h-screen pt-32 pb-24 flex items-center justify-center bg-background relative overflow-hidden">
      
      {/* Scattered Logo Icons Pattern */}
      <div 
        className="absolute inset-0 z-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: "url('/logo-icon.svg')",
          backgroundSize: "100px 100px",
          backgroundRepeat: "repeat",
          backgroundPosition: "center"
        }}
      ></div>

      {/* Center Glowing Logo */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0 flex items-center justify-center">
        {/* Glow effect behind the logo */}
        <div className="absolute w-full h-full bg-primary/20 blur-[100px] rounded-full animate-pulse"></div>
        <img 
          src="/logo.svg" 
          alt="SEMO" 
          className="w-[80vw] max-w-2xl opacity-60 drop-shadow-[0_0_40px_rgba(171,85,247,1)] animate-[pulse_3s_ease-in-out_infinite]"
        />
      </div>

      {/* Glassmorphism Wrapper for Form */}
      <div className="relative z-10 w-full max-w-[450px] mx-4 flex justify-center backdrop-blur-[2px] bg-black/20 p-2 md:p-4 rounded-[2.5rem] border border-white shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <SignIn 
          routing="path" 
          path="/sign-in" 
          signUpUrl="/sign-up" 
          fallbackRedirectUrl="/"
          appearance={{
            elements: {
              card: "bg-transparent shadow-none border-none",
            },
            variables: {
              colorBackground: "transparent"
            }
          }}
        />
      </div>
    </div>
  );
}
