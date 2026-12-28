import { lessonPicture, smallPicture } from '../data/pictures'

/** 작은 그림. 그림이 없는 이모지는 글자 그대로 나온다. 크기는 글자 크기를 따른다 */
export function Pic({ e }: { e: string }) {
  const src = smallPicture(e)
  return src ? <img className="pic" src={src} alt="" draggable={false} /> : <>{e}</>
}

export function LessonPic({ id, e }: { id: number; e: string }) {
  const src = lessonPicture(id)
  return src ? <img className="pic" src={src} alt="" draggable={false} /> : <>{e}</>
}
