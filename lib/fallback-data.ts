import type { AreaItem, FaqItem, ReviewItem, SubjectItem, TutorItem } from "@/lib/types";

export const fallbackSubjects: SubjectItem[] = [
  { name: "Mathematics Tuition", slug: "maths", category: "school", description: "Master algebra, calculus, and geometry with step-by-step guidance from expert maths home tutors in Bangalore." },
  { name: "Science Tuition", slug: "science", category: "school", description: "Build a strong foundation in physics, chemistry, and biology for classes 6 to 10 with interactive home tutoring." },
  { name: "Physics Tuition", slug: "physics", category: "school", description: "Simplify complex equations, mechanics, and electricity concepts for board exams and competitive entrance tests." },
  { name: "Chemistry Tuition", slug: "chemistry", category: "school", description: "Understand chemical equations, periodic tables, organic chemistry, and reactions with clear personal guidance." },
  { name: "Biology Tuition", slug: "biology", category: "school", description: "Excel in life sciences, anatomy, and plant physiology with detailed diagrams, memory aids, and expert tutoring." },
  { name: "English Tuition", slug: "english", category: "school", description: "Improve grammar, literature understanding, essays, and communication skills with patient educators." },
  { name: "Hindi Tuition", slug: "hindi", category: "school", description: "Enhance vocabulary, grammar rules, script writing, and comprehension scores with professional Hindi tutors." },
  { name: "Social Science Tuition", slug: "social-science", category: "school", description: "Score high in history, geography, civics, and economics with structured note-taking and concept maps." },
  { name: "Accounts Tuition", slug: "accounts", category: "commerce", description: "Demystify ledger entries, balance sheets, and financial statements for class 11, 12, and college levels." },
  { name: "Economics Tuition", slug: "economics", category: "commerce", description: "Analyze micro and macroeconomics principles, supply-demand curves, and statistics with expert assistance." },
  { name: "Business Studies Tuition", slug: "business-studies", category: "commerce", description: "Understand business operations, management theories, case studies, and trade practices with home tuition." },
];

export const fallbackAreas: AreaItem[] = [
  { name: "Whitefield", slug: "whitefield", hot: true },
  { name: "Marathahalli", slug: "marathahalli", hot: true },
  { name: "Bellandur", slug: "bellandur", hot: true },
  { name: "Sarjapur Road", slug: "sarjapur-road", hot: true },
  { name: "HSR Layout", slug: "hsr-layout", hot: false },
  { name: "Koramangala", slug: "koramangala", hot: false },
  { name: "Indiranagar", slug: "indiranagar", hot: false },
  { name: "Jayanagar", slug: "jayanagar", hot: false },
  { name: "JP Nagar", slug: "jp-nagar", hot: false },
  { name: "Electronic City", slug: "electronic-city", hot: false },
  { name: "BTM Layout", slug: "btm-layout", hot: false },
  { name: "Hebbal", slug: "hebbal", hot: false },
  { name: "Yelahanka", slug: "yelahanka", hot: false },
  { name: "Malleshwaram", slug: "malleshwaram", hot: false },
  { name: "Bannerghatta Road", slug: "bannerghatta-road", hot: false },
];

export const fallbackTutors: TutorItem[] = [
  { id: "1", name: "Ananya Rao", subject: "Maths & Physics", board: "CBSE / ICSE", exp: "8", area: "Whitefield", rating: 4.9, mode: "Home & Online", verified: true },
  { id: "2", name: "Rahul Verma", subject: "Chemistry", board: "State Board / CBSE", exp: "6", area: "Jayanagar", rating: 4.8, mode: "Home", verified: true },
  { id: "3", name: "Sneha Iyer", subject: "English & Social Science", board: "ICSE / IGCSE", exp: "5", area: "Koramangala", rating: 4.9, mode: "Online", verified: true },
  { id: "4", name: "Arjun Nair", subject: "Biology", board: "IB / IGCSE", exp: "10", area: "HSR Layout", rating: 5.0, mode: "Home & Online", verified: true },
  { id: "5", name: "Kavya Reddy", subject: "Accounts & Economics", board: "CBSE / ISC", exp: "7", area: "Indiranagar", rating: 4.8, mode: "Home", verified: true },
  { id: "6", name: "Suresh Kumar", subject: "Science & Maths", board: "State Board", exp: "12", area: "Marathahalli", rating: 4.9, mode: "Home & Online", verified: true },
];

export const fallbackReviews: ReviewItem[] = [
  {
    name: "Mrs. Ritu Sharma",
    role: "Parent of Class 10 CBSE Student (Whitefield)",
    text: "Bangalore Tuition Hub helped my son improve his Class 10 CBSE Math score from 65% to 92%. The tutor from Whitefield was extremely patient and focused on solving past papers.",
  },
  {
    name: "Mr. Anil Mehta",
    role: "Parent of IB Physics Student (HSR Layout)",
    text: "Finding a quality IB Physics tutor in HSR Layout was a major challenge. The tutor recommended by Bangalore Tuition Hub has been outstanding. Conceptual clarity has improved drastically.",
  },
  {
    name: "Mrs. Deepa Kulkarni",
    role: "Parent of Class 12 PUC Student (Indiranagar)",
    text: "My daughter was struggling with Karnataka State Board Chemistry for Class 12. The home tutor from Indiranagar cleared her basics and regularly conducted test series. Highly recommended!",
  },
];

export const fallbackFaqs: FaqItem[] = [
  { question: "Which is the best home tuition service in Bangalore?", answer: "The best service for your child is one that matches their board, class, subjects, locality and timings with a tutor they get along with, and lets you see their progress. Bangalore Tuition Hub arranges one-to-one home and online tutors in Bangalore for Classes 1 to 12 and degree courses, across CBSE, ICSE, IGCSE, IB and State Board. You get a demo class before you confirm, tests and an attendance log in the Parents Portal, and a replacement tutor if the first one isn't the right fit." },
  { question: "How can I find a home tutor in Bangalore?", answer: "Share your child's class, board, subjects, locality and preferred timings on the parent enquiry form, or call or WhatsApp +91 89044 57689. We shortlist tutors who teach that subject and board and can reach your home, send you up to three tutor profiles, and arrange a demo class with the one you choose." },
  { question: "Which subjects are available for tuition in Bangalore?", answer: "Maths, Science, Physics, Chemistry, Biology, English, Hindi, Kannada, Sanskrit, Social Studies, History, Geography, Economics, Political Science, Accountancy, Business Studies, Computer Science, Statistics, French, German and Spoken English, among others." },
  { question: "Do you provide CBSE and ICSE tuition?", answer: "Yes. CBSE and ICSE are the two boards most of our Bangalore families follow, and we have tutors for both from Class 1, including ISC for Classes 11 and 12. CBSE and ICSE tuition cost the same for the same class and plan. We also cover IGCSE, IB, the Karnataka State Board and NIOS." },
  { question: "Are tutors available for Class 10 and Class 12?", answer: "Yes. Board-exam tuition for Class 10 and Class 12 is one of our main services, for CBSE, ICSE / ISC, Karnataka SSLC / PUC, IGCSE and IB. Class 10 home tuition starts from ₹6,950 a month and Class 12 from ₹8,600 a month." },
  { question: "How can parents enquire about tuition fees?", answer: "The Plans section on this page shows the monthly fee for your child's class, board and schedule. Fees depend on the class, the board, the plan, 3 or 5 days a week and 1 to 2 hours a class. Home tuition starts from ₹4,500 a month for Classes 1 to 5, and online classes cost about 30% less. For a quote, fill in the parent enquiry form or call +91 89044 57689." },
  { question: "Do you provide online tuition?", answer: "Yes. Along with home tuition, we offer live one-to-one online classes, which cost about 30% less than home tuition for the same plan and schedule." },
  { question: "Which Bangalore locations do you cover?", answer: "We arrange home tutors across Bangalore. Our busiest areas are Marathahalli, Whitefield, Bellandur and Sarjapur Road, and we also cover HSR Layout, Koramangala, Indiranagar, Jayanagar, JP Nagar, Electronic City, Yelahanka and other localities. Tutors are matched by distance to your home. Where no home tutor can reach you, we offer online one-to-one classes." },
  { question: "What tuition plans do you offer?", answer: "We offer three plans: the Foundation Plan, the Advance Growth Plan, and the Elite Mentor Plan. They differ in tutor experience, tutor allocation, tests and assignments, doubt support, and replacement support. You can compare them in the Plans section on this page." },
  { question: "How many classes per week can my child take?", answer: "You choose 3 or 5 days a week and 1, 1.5 or 2 hours a class when you share your requirement. The schedule and fees are then planned around that, and can be discussed with the team." },
  { question: "Can I track my child's attendance and progress?", answer: "Yes. Parents get access to the Parents Portal, which shows class dates, topics covered, and the attendance log for every class." },
  { question: "Which boards do your tutors cover?", answer: "Our tutors teach students from CBSE, ICSE / ISC, IGCSE, IB, the Karnataka State Board and NIOS, for Classes 1 to 12 and degree courses." },
  { question: "Do you provide tuition for Class 11 and 12 Science and Commerce?", answer: "Yes. Tutors are available for Class 11 and 12 subjects such as Physics, Chemistry, Maths, Biology, Accountancy, Business Studies and Economics, with a focus on concept clarity and board exam preparation." },
  { question: "Do you offer tuition for graduation students?", answer: "Yes. Along with Classes 1 to 12, we help degree students (B.Com, BBA, BCA, B.Sc, B.A, B.E / B.Tech and diploma courses) find tutors for their subjects, depending on the subject and tutor availability." },
  { question: "Do you offer classes beyond school subjects?", answer: "Yes. Apart from academic tuition, you can find tutors for Spoken English, Music, Programming, Fitness, and Soft Skills." },
  { question: "Do tutors give tests and homework support?", answer: "Yes. Depending on your plan, tutors provide homework support, regular practice, and monthly or bi-weekly tests and assignments to track your child's progress." },
  { question: "Can parents request a demo class before finalising a tutor?", answer: "Yes. A demo class with the tutor you pick is arranged before regular classes are confirmed. The date and time are agreed with the team." },
  { question: "What happens if a class is missed?", answer: "Every class is recorded in the attendance log as done or missed. If a class is missed with 24 hours' notice, the team helps arrange a replacement class." },
  { question: "How does Bangalore Tuition Hub select tutors?", answer: "The matching process considers subject expertise, educational qualifications, relevant experience, availability, location, and applicable identity or credential checks." },
  { question: "Does Bangalore Tuition Hub provide female home tutors?", answer: "Yes, you can ask for a female (or male) tutor on the enquiry form. Availability depends on the subject, locality and schedule." },
  { question: "What if I am not satisfied with the tutor?", answer: "If there is a genuine concern with the tutor, Bangalore Tuition Hub arranges a replacement tutor. The replacement timeline depends on your plan and is explained in our Terms & Conditions." },
  { question: "How can I become a tutor with Bangalore Tuition Hub?", answer: "Tutors can apply through the Tutor Verification page on our website. After the profile is reviewed and approved, the team matches tutors with students based on subject, location, and availability." },
];
