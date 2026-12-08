export type AppCard = {
  name: string;
  path: string;
  role: string;
  stack: string[];
};

export type StackGroup = {
  area: string;
  items: { name: string; why: string }[];
};

export type FlowStep = {
  title: string;
  body: string;
};

export type Decision = {
  title: string;
  body: string;
};
