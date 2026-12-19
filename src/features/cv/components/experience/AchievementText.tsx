export default function AchievementText({ text }: { text: string }) {
  return <>{text.split(/(\{\{.*?\}\})/).map((part, index) => index % 2
    ? <strong key={index}>{part.slice(2, -2)}</strong>
    : <span key={index}>{part}</span>
  )}</>
}
