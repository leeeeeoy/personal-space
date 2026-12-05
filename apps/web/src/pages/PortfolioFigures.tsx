export function CaseExample({
  id,
  example,
}: Readonly<{
  id: string
  example: { title: string; steps: string[][] }
}>) {
  return (
    <figure className="case-figure" aria-labelledby={`${id}-example`}>
      <figcaption id={`${id}-example`}>{example.title}</figcaption>
      <ol>
        {example.steps.map(([label, text]) => (
          <li key={label}>
            <strong>{label}</strong>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </figure>
  )
}
