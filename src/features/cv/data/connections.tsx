import { InlineIcons } from '@/features/cv/utils/icons';
import { Connection } from "@/features/cv/types/profile";

export const connection: Connection[] = [
  {
    type: 'phone',
    icon: <InlineIcons.Phone className="w-full h-full" />,
    text: "+44 (0)7551545656",
    href: "tel:+447551545656"
  },
  {
    type: 'email',
    icon: <InlineIcons.Mail className="w-full h-full" />,
    text: "sam@recodify.co.uk",
    href: "mailto:sam@recodify.co.uk"
  },
  {
    type: 'location',
    icon: <InlineIcons.MapPin className="w-full h-full" />,
    text: "Bristol, UK"
  },
  {
    type: 'stackoverflow',
    icon: <InlineIcons.StackOverflow className="w-full h-full" />,
    text: "stk.so/recodify",
    href: "https://stk.so/recodify"
  },
  {
    type: 'linkedin',
    icon: <InlineIcons.LinkedIn className="w-full h-full" />,
    text: "mylinkd.in/sam-shiles",
    href: "https://mylinkd.in/sam-shiles"
  },
  {
    type: 'github',
    icon: <InlineIcons.GitHub className="w-full h-full" />,
    text: "github.com/recodify",
    href: "https://github.com/recodify"
  }
];