export type Email = {
  from: string;
  subject: string;
  body: string;
};

export const sampleEmails: Email[] = [
  {
    from: "sara@example.com",
    subject: "Math help for my son",
    body: "Hi, my son is in grade 9 and needs help with math. Is Tuesday after 5 okay? Thanks, Sara",
  },
  {
    from: "omar@example.com",
    subject: "Need to cancel",
    body: "Hello, I have to cancel my physics session this Thursday. Can I move it to Saturday? Omar",
  },
  {
    from: "lina@example.com",
    subject: "Prices?",
    body: "How much is one hour of grade 11 chemistry? Do you have online sessions?",
  },
];