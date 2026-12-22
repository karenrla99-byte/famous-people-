/** 별이 반짝이며 퍼진다 (맞혔을 때·조각을 넣었을 때). 부모에 position 이 있어야 한다 */
export function Sparkles() {
  return (
    <span className="sparkles" aria-hidden>
      {Array.from({ length: 8 }, (_, i) => (
        <svg key={i} viewBox="0 0 24 24" width={24} height={24}>
          <path d="M12 0Q12 12 24 12Q12 12 12 24Q12 12 0 12Q12 12 12 0Z" />
        </svg>
      ))}
    </span>
  )
}
