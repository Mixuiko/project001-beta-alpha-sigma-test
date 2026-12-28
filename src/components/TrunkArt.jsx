/* ลายเส้นของลำต้นหนึ่งต้น tone: ink = หมึกบนเทาเปลือกไม้, night = เส้นสว่างบนพื้นมืด */
export function TrunkArt({ art, tone = 'ink', fill = true, cut = true }) {
  return (
    <g className={`trunk trunk-${tone}`}>
      {fill && <path className="trunk-body" d={art.body} />}
      <path className="trunk-bark" d={art.bark} />
      <path className="trunk-shade" d={art.shade} />
      <path className="trunk-ribs" d={art.ribs} />
      <path className="trunk-frame" d={art.frame} />
      <path className="trunk-outline" d={art.outline} />
      {cut && <TrunkCut art={art} />}
    </g>
  )
}

export function TrunkCut({ art }) {
  return (
    <g className="trunk-cut">
      <path className="cut-flesh" d={art.cut} />
      <path className="cut-milk" d={art.flow} style={{ strokeWidth: art.milkWidth }} />
    </g>
  )
}
