import { IconBinoculars } from "@tabler/icons-react";
import { Lightbulb, Target, Settings, Users } from "lucide-react";
import React from "react";

// Mapping icons dynamically
const getIconComponent = (iconName) => {
  switch (iconName) {
    case "IconBinoculars":
      return <IconBinoculars className="w-8 h-8" />;
    case "Target":
      return <Target className="w-8 h-8" />;
    case "Lightbulb":
      return <Lightbulb className="w-8 h-8" />;
    case "Users":
      return <Users className="w-8 h-8" />;
    case "Settings":
      return <Settings className="w-8 h-8" />;
    default:
      return null;
  }
};

type VisionMissionProps = {
  isVision: boolean;
  title: string;
  description: string;
  imgSrc: string;
  className?: string;
  shortdescrip: string;
  points: Array<{ icon: string; title: string; shortDescription: string }>; // Added points
};

const VisionMission: React.FC<VisionMissionProps> = ({
  isVision,
  title,
  description,
  imgSrc,
  className,
  shortdescrip,
  points // receiving points as props
}) => {
  return (
    <div
      className={`bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-lg border-2 
                  border-muted-foreground hover:border-gray-300 w-full p-2 flex justify-center p-8 ${className}`}
    >
      <div className="rounded-md flex flex-col md:flex-row max-w-6xl w-full">
        {/* Left Section (Dynamically showing points based on Vision or Mission) */}
        <div
          className={`text-white py-5 px-0 md:p-8 w-full md:w-1/3 flex flex-col space-y-8 rounded-l-lg ${
            isVision ? "md:order-3 order-3" : "order-3 md:order-1"
          }`}
        >
          {/* Map through the points array and render each point */}
          {points.map((point, index) => (
            <div key={index} className="flex items-start space-x-4">
              <div className="text-3xl">
                {/* Dynamic icon */}
                {getIconComponent(point.icon)}
              </div>
              <div>
                <h2 className="font-bold text-lg">{point.title}</h2>
                <p className="text-sm">{point.shortDescription}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Middle Section (Image) */}
        <div className={`w-full md:w-1/3 order-2 ${isVision ? "" : ""}`}>
          <img
            src={imgSrc}
            alt={isVision ? "Vision Image" : "Mission Image"}
            className="w-full h-full object-cover rounded-md"
             loading="lazy"
          />
        </div>

        {/* Right Section (Our Vision & Mission Text) */}
        <div
          className={`rounded-md w-full md:w-1/3 py-5 px-0 md:p-8 flex flex-col justify-center ${
            isVision ? "order-1" : "order-1 md:order-3"
          }`}
        >
          <h1 className="text-3xl font-bold mb-4">{title}</h1>
          <p className="text-white text-sm">{description}</p>
        </div>
      </div>
    </div>
  );
};

export default VisionMission;
