export const debriefTitle = 'Different conclusions, disciplined reasoning';

const introduction = 'By the end of 2023, 194 stores offered exams (Exhibit 2). Most customers had historically obtained prescriptions elsewhere. What does each argument assume about why a customer would switch?';

const cases = {
  stores: {
    title: 'A case for selective stores',
    argument: "A patient who orders glasses at the end of an exam may never visit our website. I would open stores where local practices have long waits. If we can offer an earlier exam and fit frames in one visit, we could win both the appointment and the sale.",
    evidence: "Independent retailers accounted for about half of U.S. prescription optical sales. Exhibit 2 shows that Warby Parker already offers exams in 194 stores.",
    assumption: "There are markets where patients would leave a familiar practice for a faster appointment. Enough would buy glasses to cover the cost of opening and running the store.",
    compromise: "While we open stores, Eyeconic could win online buyers who want to use their vision benefits.",
    reconsider: "Check appointment availability at nearby practices. If patients can already get an exam quickly, or if most store orders would have come through our website anyway, the case for a lease weakens.",
  },
  digital: {
    title: 'A case for digital expansion',
    argument: "I would compete with Eyeconic by letting shoppers send their frame choices to staff when booking an exam. Their favorites could be waiting when they arrive. If each of 194 stores won one extra order a week, that would add 10,088 orders in 52 weeks without another lease.",
    evidence: "Exhibit 2 shows the reach of the existing exam network. The case describes how a shopper could start online and finish the purchase at a store.",
    assumption: "The extra order is hypothetical. It assumes spare appointments, staff time, and shoppers who would otherwise buy elsewhere. Some may already get help choosing frames from a local provider.",
    compromise: "Shoppers who live far from a Warby Parker store may keep buying from a nearby practice while we delay expansion.",
    reconsider: "Compare profit across both channels in similar markets with and without the change. If online bookings simply replace phone bookings or new sales generate too little gross profit to cover software and training costs, the argument weakens.",
  },
  staged: {
    title: 'A case for staged investment',
    argument: "Revenue rose 12% while gross margin fell 2.5 percentage points (Exhibit 1). I would test a store and a booking change in markets with similar competitors. Back the option that adds more profit per dollar invested, provided we can decide before a rival takes the next site.",
    evidence: "Exhibit 1 gives company totals. It leaves open how much the next store or an improvement to online booking would earn.",
    assumption: "We can compare the results with similar markets where nothing changes. A new store has time to attract customers before we must decide on the next lease.",
    compromise: "We delay improvements across the network and give competitors time to secure locations or match a booking feature.",
    reconsider: "If one market has far fewer optical practices, weak local competition might explain the result. Would the test still tell us enough to justify waiting?",
  },
};

const positions = [cases.stores, cases.digital, cases.staged];

export function DecisionSummary() {
  return <>
    <p className="lead">{introduction}</p>
    {positions.map(position => <section className="note" key={position.title}>
      <h2 className="eyebrow">{position.title}</h2>
      <p>{position.argument}</p>
    </section>)}
    <p>There is no single right choice. The store count is a fact. The extra order is an assumption. So are the long waits and the time available to test. If local practices extended their hours or LensCrafters matched the booking feature, would you still make the same choice?</p>
    <p>Make the strongest case for the best alternative you would delay. The benefit you give up is the opportunity cost of your choice.</p>
  </>;
}

// Earlier attempts spread the debrief across three saved pages. Preserve their order.
export function Debrief({part}:{part?:0|1|2}={}) {
  const legacyOrder = [cases.stores, cases.staged, cases.digital];
  const selected = part === undefined ? positions : [legacyOrder[part]];
  return <section className="debrief">
    {part === undefined && <><h2>{debriefTitle}</h2><p>{introduction}</p></>}
    {selected.map(position => <article className="argument" key={position.title}>
      <h3>{position.title}</h3>
      <p>{position.argument}</p>
      <dl>
        <dt>Evidence</dt><dd>{position.evidence}</dd>
        <dt>Assumption</dt><dd>{position.assumption}</dd>
        <dt>Compromise</dt><dd>{position.compromise}</dd>
        <dt>What could change the choice</dt><dd>{position.reconsider}</dd>
      </dl>
    </article>)}
    {(part === undefined || part === 2) && <>
      <h3>What you learned beyond this decision</h3>
      <p>There is no single right choice. A strong argument distinguishes what the case establishes from what you assume. It explains why a customer would choose Warby Parker and what evidence would change your mind.</p>
      <p>The resource-based view helps you ask which capabilities matter and whether competitors can match them. To identify the opportunity cost, make the strongest case for the alternative you would delay. What benefit would you give up?</p>
      <p>When you read your next case, keep those facts, assumptions, and questions in your notes. In discussion, listen for evidence that challenges the assumption behind your recommendation.</p>
    </>}
  </section>;
}
