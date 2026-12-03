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
    "title": "Making eyewear easier to buy",
    "paragraphs": [
      "Warby Parker was founded by four Wharton MBA classmates: Dave Gilboa, Neil Blumenthal, Andrew Hunt, and Jeffrey Raider. Frustrated by expensive glasses, they launched the company online in February 2010, selling their own designs directly to customers. Its Home Try-On program addressed a practical obstacle: customers wanted to see how frames looked and felt before buying them. They could select five frames and try them at home for five days. The first permanent store followed in 2013. By the end of 2023, the company operated a network across the United States and Canada.",
      "They entered a market with powerful established businesses, including Luxottica, which owned eyewear brands and retail chains. By 2023, the filing identified EssilorLuxottica and VSP as competitors, alongside independent optical shops. Competition involved price, quality, style, and service, in stores and online. A convenient website could help a returning buyer; a new customer might still need a fitting or eye exam."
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
      "By year end, 194 stores offered in-person eye exams. Management described stores as a means of building awareness and acquiring customers. A location could introduce the brand to someone who had never visited its website, offer help choosing frames, and provide a reason to return. For the store proposal, the opportunity was to make that service available in additional markets.",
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
