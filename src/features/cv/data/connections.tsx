import { Mail, Phone, MapPin } from 'lucide-react';
import { FiGithub } from "react-icons/fi";
import { FaLinkedinIn } from "react-icons/fa";
import { FaStackOverflow } from "react-icons/fa6";
import { Connection } from "@/features/cv/types/profile";

export const connection: Connection[] = [
  {
    type: 'location',
    icon: <MapPin className="w-full h-full" />,
    text: "Bristol, UK"
  },
  {
    type: 'phone',
    icon: <Phone className="w-full h-full" />,
    text: "+44 (0)7551545656",
    href: "tel:+447551545656"
  },
  {
    type: 'email',
    icon: <Mail className="w-full h-full" />,
    text: "sam@recodify.co.uk",
    href: "mailto:sam@recodify.co.uk"
  },
  {
    type: 'github',
    icon: <FiGithub className="w-full h-full" />,
    text: "github.com/recodify",
    href: "https://github.com/recodify"
  },
  {
    type: 'linkedin',
    icon: <FaLinkedinIn className="w-full h-full" />,
    text: "linkedin.com/in/samshiles",
    href: "https://linkedin.com/in/samshiles"
  },
  {
    type: 'stackoverflow',
    icon: <FaStackOverflow className="w-full h-full" />,
    text: "stackoverflow.com/users/sam-shiles",
    href: "https://stackoverflow.com/users/sam-shiles"
  }
];
