export const debriefTitle = 'Different conclusions, disciplined reasoning';

const introduction = 'Exhibit 2 shows that 194 of Warby Parker’s 237 stores offered eye exams. The same evidence can support different recommendations. Look for the assumption behind each one.';

const cases = {
  stores: {
    title: 'A case for selective stores',
    argument: 'An independent practice can sell glasses as soon as an exam ends. If patients go there because Warby Parker is too far away, a nearby store could win both the exam and the sale. Even perfect online booking won’t shorten the drive.',
    evidence: 'Independent retailers accounted for about half of U.S. prescription optical sales. Exhibit 2 shows that Warby Parker already knows how to offer exams in its stores.',
    assumption: 'Enough new customers would switch to cover rent, staffing, and the cost of opening the store.',
    compromise: 'Customers at existing stores would wait longer for improvements to booking and reordering.',
    reconsider: 'If most buyers at a new store would have ordered from Warby Parker online anyway, the store could add costs with little new business.',
  },
  digital: {
    title: 'A case for digital expansion',
    argument: 'Let shoppers book an exam and share their frame choices with staff in one step. Suppose each of the 194 stores wins one extra order a week. Over 52 weeks, that adds 10,088 orders without another lease. Even after software and training costs, those sales could earn more than a new store.',
    evidence: 'Exhibit 2 describes customers moving between the website and stores. A better online booking process could win a sale even if the customer pays in person.',
    assumption: 'The extra order is a hypothetical example. It assumes stores have appointments to fill and that easier booking wins customers who would otherwise leave without buying.',
    compromise: 'A better website still leaves some customers too far from a fitting. A rival could win their business while Warby Parker delays expansion.',
    reconsider: 'Compare total profit across both channels in similar markets with and without the change. If online bookings simply replace phone bookings, or additional sales fail to cover software and training costs, the argument weakens.',
  },
  staged: {
    title: 'A case for staged investment',
    argument: 'Revenue grew 12% while gross margin fell 2.5 percentage points (Exhibit 1). Judging by sales alone could lead to an expensive mistake. Test a store in one market and easier booking in a similar market. Compare the additional profit per dollar invested before expanding.',
    evidence: 'Exhibit 1 gives company totals. It leaves open how much the next store or a change to the website would earn.',
    assumption: 'The test markets are similar enough to compare, and the results will arrive in time to guide the next investment.',
    compromise: 'Waiting delays improvements elsewhere. A rival could secure a promising location during the test.',
    reconsider: 'If a desirable site is available only briefly, the cost of losing it could outweigh the benefit of better information.',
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
    <p>There is no single right choice. The store count is a fact. The extra order is an assumption. Would it hold if most exam slots were already full? Which assumption could change your own recommendation?</p>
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
