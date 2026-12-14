export const sourceUrl='https://www.sec.gov/Archives/edgar/data/1504776/000150477624000006/wrby-20231231.htm';
export const caseTitle = 'The next dollar of growth';
export const caseNote = 'An original teaching case based on public information available on March 1, 2024. Dave Gilboa and Neil Blumenthal are real co-founders and co-CEOs at that date. The investment review, proposals, and decision agenda are constructed for this exercise, not a report of an actual meeting or their private views. No dialogue is attributed to them.';
export const caseSections = [
  {
    "title": "The next investment",
    "paragraphs": [
      "On March 1, 2024, Dave Gilboa had two sets of numbers to reconcile. Warby Parker, the eyewear company he led with fellow co-founder Neil Blumenthal, had ended 2023 with 237 stores, 37 more than a year earlier. It had also recorded a net loss of $63.2 million. The business was growing, but the question of where to put the next dollar had become harder to answer.",
      "At the next investment review, Gilboa would need a priority that he and Blumenthal could defend. Additional stores would bring fitting and eye exams closer to more customers. Digital improvements could help the company get more from the business it already had. A limited test of both would preserve room to change direction, but postpone a larger commitment. Each proposal promised growth. Each involved a trade-off: funding one priority would delay the benefits of another."
    ]
  },
  {
    "title": "Warby Parker and its rivals",
    "subheading": { "before": 1, "title": "How competitors reached customers" },
    "paragraphs": [
      "Dave Gilboa, Neil Blumenthal, Andrew Hunt, and Jeffrey Raider were MBA classmates at Wharton. Frustrated by expensive glasses, they launched Warby Parker online in February 2010 to sell their own designs directly to customers. Glasses started at $95, including prescription lenses. Home Try-On let customers try five frames at home for five days. The first permanent store opened in 2013. By 2023, Warby Parker had stores across the U.S. and Canada.",
      "In 2010, Luxottica already owned Ray-Ban, Oakley, and Persol. It also ran LensCrafters and Sunglass Hut, where it could give its frames prime display space. In 2018, Luxottica combined with lens maker Essilor.",
      "Warby Parker named EssilorLuxottica and vision benefits provider VSP as direct competitors in its 2023 annual report (Form 10-K), filed with the SEC on February 29, 2024. Eligible VSP members could use their vision benefits to buy glasses online at Eyeconic and get a free frame adjustment from a local network doctor. Would Warby Parker’s $95 glasses cost that shopper less out of pocket?"
    ]
  },
  {
    "title": "The financial position",
    "paragraphs": [
      "Revenue had risen from $598.1 million in 2022 to $669.8 million in 2023. Gross profit increased from $341.1 million to $365.2 million, while gross margin fell from 57.0% to 54.5%. The annual net loss was smaller than the previous year's $110.4 million. Exhibit 1 set out a business with higher sales and a narrowing loss, but less gross profit for each dollar of revenue.",
      "Those results gave the investment review competing pressures. Slowing expansion could forgo customers the company was equipped to serve. Further commitments would need to earn their place in a business that remained unprofitable. The aggregate figures did not separate the return from a newly opened location from the performance of an established store or a digital initiative. Sales growth did not show whether another store or a digital improvement would earn a better return."
    ]
  },
  {
    "title": "The case for being nearby",
    "paragraphs": [
      "At an independent practice, a patient could finish an eye exam and order glasses before leaving the office. Independent retailers accounted for about half of U.S. prescription optical sales in 2023, according to Warby Parker’s Form 10-K. By year end, 194 Warby Parker stores offered in-person eye exams. Management saw stores as a way to build awareness and attract customers.",
      "The commitment would extend beyond opening the doors. A location needed premises, people, and reliable service. A strong result in an established market would not guarantee a similar result elsewhere. Some visitors might otherwise have bought online; others might become customers only because a store was nearby. A new location would have to win customers from established optical providers, not simply move existing online purchases into a store. Its added sales would need to cover those costs."
    ]
  },
  {
    "title": "Getting more from the existing network",
    "paragraphs": [
      "The digital proposal would improve the website and app to help more customers complete a purchase using the existing network. Someone might browse frames online, visit a store for fitting, and order later. Priorities could include clearer guidance on frame width and fit, easier booking of exams at nearby stores, and fewer steps to upload a prescription or reorder. Store staff could also retrieve a customer's saved frame choices so the customer would not have to start again.",
      "The aim was to reduce abandoned purchases and encourage repeat buying. The work would require software development, links between store and online systems, and staff training. Extra gross profit or savings in serving customers would need to cover development and ongoing support costs. Higher online sales alone would not establish that benefit. These improvements would not bring an exam or fitting service closer to customers who lacked a nearby store, and rivals could offer similar features."
    ]
  },
  {
    "title": "A smaller commitment first",
    "paragraphs": [
      "A staged proposal would narrow the immediate commitment. A small set of store and digital initiatives could be compared before the company backed a broader program. Gilboa would retain the ability to redirect spending if early results challenged the original expectations. The proposal also left open a difficult question: whether a limited test could reveal enough about demand in other markets to guide the larger decision.",
      "Waiting carried its own cost. Rivals could win customers or secure a worthwhile location during a test. Delaying digital improvements would also postpone benefits across the existing network. Running several initiatives would also consume management attention. The staged proposal needed an end point. Without a clear decision to follow the results, a pilot could become another continuing activity competing for the same resources."
    ]
  },
  {
    "title": "A priority for the review",
    "paragraphs": [
      "The three proposals were now ready for comparison in Exhibit 3. None required Warby Parker to abandon a channel. They differed in what would receive attention first and what would have to wait. Gilboa needed to connect that priority to the customer experience the company wanted to provide and to a credible path toward better economics.",
      "The material available for this review contained company results and a description of the business, but no comparable forecast for the next store and the next digital project. It could support a direction without resolving every investment detail. Gilboa would have to decide which uncertainty he was willing to accept, what further evidence he needed before a larger commitment, and when delay would cost more than it taught him. What priority should he take into the review?"
    ]
  }
];
export const challenge:Record<string,{voice:string;text:string;guide:string}>={
 stores:{voice:'An objection from a finance perspective',text:'You have shown that the network grew, but not that another store will create enough new demand to cover its commitments. How will you distinguish an attractive location from sales that simply move between channels?',guide:'A strong response names an incremental measure, a comparison, and a condition under which you would stop expansion.'},
 digital:{voice:'An objection from a customer-service perspective',text:'What if fitting and eye exams are the reasons customers trust the business? How will an investment in digital conversion preserve that value rather than assume customers no longer need it?',guide:'A strong response identifies the customer task, explains how channels work together, and names evidence that would favor a store instead.'},
 staged:{voice:'An objection from an operating perspective',text:'Testing can postpone a hard decision. What exactly will you test, what result will trigger investment, and what will you do if the evidence remains mixed?',guide:'A strong response sets a bounded test and a decision rule, while acknowledging the cost of waiting.'},
};
