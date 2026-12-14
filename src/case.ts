export const sourceUrl='https://www.sec.gov/Archives/edgar/data/1504776/000150477624000006/wrby-20231231.htm';
export const caseTitle = 'The next dollar of growth';
export const caseNote = 'An original teaching case based on public information available on March 1, 2024. Dave Gilboa and Neil Blumenthal were co-founders and co-CEOs at that date. The investment review and proposals are fictional. They illustrate a strategic choice without attributing private views or dialogue to either executive.';

export const industryTitle = 'Industry and competitors';

type CaseSection = {
  title: string;
  photo?: 'storefront' | 'founders' | 'competitor' | 'interior' | 'digital';
  paragraphs: string[];
};

export const caseSections: CaseSection[] = [
  {
    title: "The next investment",
    photo: "storefront",
    paragraphs: [
      "On March 1, 2024, Dave Gilboa had two sets of numbers to reconcile. Warby Parker, the eyewear company he led with fellow co-founder Neil Blumenthal, had ended 2023 with 237 stores, 37 more than a year earlier. It had also recorded a net loss of $63.2 million. The business was growing, but the question of where to put the next dollar had become harder to answer.",
      "At the next investment review, Gilboa would need a priority that he and Blumenthal could defend. Should they open stores closer to potential customers, make it easier to shop online and use existing stores, or test both ideas before committing more money? Fourteen years earlier, Gilboa and his classmates had set out to help people buy glasses without ever visiting a store."
    ]
  },
  {
    title: "How Warby Parker began",
    photo: "founders",
    paragraphs: [
      "Just before starting his MBA at Wharton, Gilboa lost a pair of glasses that had cost him $700. He spent his first semester without them. Why was a replacement so expensive?",
      "His classmates Neil Blumenthal, Andrew Hunt, and Jeffrey Raider shared his frustration. Blumenthal knew eyewear manufacturers through his work at VisionSpring. The four could avoid a separate retailer's markup by designing their own frames and selling directly to customers online. In February 2010, they launched Warby Parker with glasses starting at $95, prescription lenses included.",
      "How could customers judge the fit online? Home Try-On let them borrow five frames for five days. Warby Parker paid for shipping even if no sale followed.",
      "When trial frames ran out, the founders invited five customers to Blumenthal's Philadelphia apartment. They tried on frames at his dining table and ordered through the website on a laptop. In 2013, Warby Parker opened its first permanent store in New York."
    ]
  },
  {
    title: industryTitle,
    photo: "competitor",
    paragraphs: [
      "In 2010, a shopper could walk into LensCrafters and ask for Ray-Ban frames. Luxottica owned both the chain and the brand. Its other brands included Oakley and Persol. It also ran Sunglass Hut. Luxottica could give its brands prominent displays in its own stores. Warby Parker had to persuade shoppers to try an unfamiliar name. In 2018, Luxottica joined lens maker Essilor to form EssilorLuxottica.",
      "Warby Parker's 2023 annual report (Form 10-K), filed with the SEC on February 29, 2024, named EssilorLuxottica and vision benefits provider VSP as direct competitors. Eligible members could use their benefits online at VSP's Eyeconic and get a free frame adjustment from a local network doctor. Would Warby Parker's $95 starting price still look attractive after insurance?",
      "Independent retailers accounted for about half of U.S. prescription optical sales in 2023, according to the Vision Council. At an independent practice, a patient could order glasses from a trusted doctor immediately after an exam. What would persuade that patient to shop elsewhere?"
    ]
  },
  {
    title: "The financial position",
    paragraphs: [
      "Winning customers was only part of Gilboa's problem. As Exhibit 1 shows, revenue rose from $598.1 million in 2022 to $669.8 million in 2023. Gross profit increased from $341.1 million to $365.2 million, while gross margin fell from 57.0% to 54.5%. The net loss narrowed from $110.4 million to $63.2 million.",
      "Warby Parker earned more gross profit in total but kept less of each sales dollar after paying for the goods and services it sold. Gilboa needed to know what each proposal would earn after its extra costs. The company totals offered no way to tell how much a new store or a change to the website would add."
    ]
  },
  {
    title: "The case for being nearby",
    photo: "interior",
    paragraphs: [
      "By the end of 2023, 194 Warby Parker stores offered in-person eye exams. Yet the company reported that most of its customers had historically obtained their prescriptions from other doctors. They were willing to get an exam in one place and buy glasses in another.",
      "How could Warby Parker reach patients who bought glasses where they had their eyes examined? A nearby Warby Parker store could compete for the exam itself. If a patient booked there, staff could help select and fit frames in the same visit.",
      "Management saw stores as a way to attract customers. But each location would add rent and staffing costs. If its buyers would otherwise have ordered from Warby Parker online, the company could end up paying more to serve the same people."
    ]
  },
  {
    title: "Getting more from the existing network",
    photo: "digital",
    paragraphs: [
      "A patient leaving an eye exam had a prescription in hand and a display of frames within reach. Why would she pull out her phone and order from Warby Parker?",
      "The digital proposal would improve the website and app. A shopper could get clearer advice on frame width, upload a prescription in fewer steps, or reorder a favorite pair. Someone who needed an exam could book a nearby appointment and share a shortlist of frames with store staff in one step. The frames could be ready to try when the customer arrived.",
      "Eyeconic already linked online shopping with local service. Would a smoother visit win customers if they paid less elsewhere after insurance? Gross profit on new orders or savings on existing ones would have to cover software, staff training, and support. The improvements would still leave some buyers far from a fitting."
    ]
  },
  {
    title: "A smaller commitment first",
    paragraphs: [
      "The third proposal would test what kept shoppers from choosing Warby Parker. In one market, the company could open a store offering exams. In another, it could improve booking and frame selection at existing stores. Gilboa could track changes in profit across both channels in each market. He could use similar markets where Warby Parker made no change to estimate what would have happened anyway.",
      "The comparison would be misleading if one market had few local alternatives and the other had an established optical practice on every block. A new store might also take longer to attract customers than a booking change would take to show results.",
      "Waiting had a price. A rival could lease a promising site during the test. Gilboa would need to decide in advance what result would justify investing more and how long he could afford to wait."
    ]
  },
  {
    title: "A priority for the review",
    paragraphs: [
      "Under all three proposals in Exhibit 3, Warby Parker would keep selling in stores and online. The proposals competed for the same budget and management time. Putting one first meant delaying the benefits of another.",
      "A patient who bought glasses from the doctor after every exam might need a reason to switch providers. Someone who liked that doctor but wanted different frames might welcome a simpler way to order. The figures in the review did not show how many people fell into either group.",
      "Where should Gilboa invest first to grow profitably? Which customers would choose Warby Parker over the alternatives, and what evidence would make him reconsider?"
    ]
  }
];

export const challenge:Record<string,{voice:string;text:string;guide:string}>={
 stores:{
  voice:'An objection from a finance perspective',
  text:"A local practice can sell glasses right after an exam. LensCrafters can draw shoppers who ask for Ray-Ban by name. Which customers would a new Warby Parker store win, and why?",
  guide:"I would target patients who value a faster exam over a familiar brand like Ray-Ban. I would reconsider if store sales simply replaced web orders without increasing total profit."
 },
 digital:{
  voice:'An objection from a customer-service perspective',
  text:"An eligible Eyeconic shopper can use vision benefits online and get a local adjustment. Why would easier booking or frame selection win that customer? What if the deciding factor is the price after insurance?",
  guide:"Eyeconic offers adjustments after purchase. I would test whether advice before purchase wins extra orders. I would reconsider if shoppers still chose a lower price after insurance."
 },
 staged:{
  voice:'An objection from an operating perspective',
  text:"Suppose LensCrafters could lease the site you want while you run a test. What could you learn that would be worth that risk, and when would you stop testing?",
  guide:"With gross margin down 2.5 percentage points, I want to compare profit per dollar invested. If LensCrafters could secure the next site before we had results, I would reconsider waiting."
 },
};
