import { Link } from 'react-router-dom'

const notes = [
  {
    title: 'Ánh sáng trước đồ đạc',
    text: 'Một căn phòng đẹp thường bắt đầu từ cửa sổ. Chúng tôi chọn màu linen và gỗ sáng để giữ ánh sáng, không nuốt mất nó.',
  },
  {
    title: 'Ít món, đúng món',
    text: 'Sofa, bàn, một chiếc đèn. Phần còn lại là khoảng trống để nhà vẫn thở được sau nhiều năm.',
  },
  {
    title: 'Vật liệu được chạm',
    text: 'Sồi, walnut, đồng mờ, vải thô. Bề mặt phải đẹp khi nhìn gần, không chỉ trong ảnh.',
  },
]

export default function InspirationPage() {
  return (
    <article className="mx-auto max-w-[980px] px-5 py-16 lg:py-24">
      <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Inspiration</p>
      <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
        Nhà ở yên khi đồ đạc biết lùi lại.
      </h1>
      <p className="mt-8 max-w-2xl text-lg leading-relaxed text-muted">
        HTTT05 lấy nhịp từ các lookbook Bắc Âu: nền kem, chữ thanh, ảnh lớn, và những món nội thất có tuổi thọ dài hơn một mùa xu hướng.
      </p>
      <div className="mt-14 grid gap-10 border-t border-line pt-12 sm:grid-cols-3">
        {notes.map((note) => (
          <section key={note.title}>
            <h2 className="font-serif text-3xl">{note.title}</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">{note.text}</p>
          </section>
        ))}
      </div>
      <Link
        to="/shop"
        className="mt-14 inline-flex border border-ink px-7 py-3.5 text-[12px] tracking-[0.22em] uppercase transition hover:bg-ink hover:text-ivory"
      >
        Xem bộ sưu tập
      </Link>
    </article>
  )
}
