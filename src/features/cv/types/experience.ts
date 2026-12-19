export interface Achievement {
  id: string;
  text: string;
  hidden?: boolean;
  printPageTop?: boolean;
}

export interface ExperienceRole {
  id: string;
  title: string;
  company: string;
  website?: string;
  industry?: string;
  period: {
    start: string;
    end: string;
  };
  introduction?: string;
  technologies?: string[];
  achievements?: Achievement[];
  bumpdown?: number;
  allowPrintSplit?: boolean;
  printBreak?: {
    styled?: boolean;
    plain?: boolean;
  };
}
