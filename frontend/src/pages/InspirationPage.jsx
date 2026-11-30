import { Link } from 'react-router-dom'
import Reveal from '../components/ui/Reveal'

const notes = [
  {
    title: 'Ánh sáng trước đồ đạc',
    text: 'Một căn phòng đẹp thường bắt đầu từ cửa sổ. Chúng tôi chọn màu linen và gỗ sáng để giữ ánh sáng, không nuốt mất nó.',
    image: '/images/inspiration-light.jpg',
    alt: 'Ánh sáng buổi sáng dịu nhẹ qua rèm linen trên nền tường kem và sàn gỗ sồi',
  },
  {
    title: 'Ít món, đúng món',
    text: 'Sofa, bàn, một chiếc đèn. Phần còn lại là khoảng trống để nhà vẫn thở được sau nhiều năm.',
    image: '/images/inspiration-space.jpg',
    alt: 'Phòng khách tối giản với sofa vải linen, bàn gỗ walnut và đèn sàn',
  },
  {
    title: 'Vật liệu được chạm',
    text: 'Sồi, walnut, đồng mờ, vải thô. Bề mặt phải đẹp khi nhìn gần, không chỉ trong ảnh.',
    image: '/images/inspiration-material.jpg',
    alt: 'Cận cảnh vân gỗ sồi, walnut, tay nắm đồng mờ và vải linen thô',
  },
]

export default function InspirationPage() {
  return (
    <article className="mx-auto max-w-[1280px] px-5 py-16 lg:px-10 lg:py-24">
      <div className="max-w-2xl">
        <p className="text-[11px] tracking-[0.24em] text-muted uppercase">Cảm hứng</p>
        <h1 className="mt-4 font-serif text-5xl leading-tight sm:text-6xl">
          Nhà ở yên khi đồ đạc biết lùi lại.
        </h1>
        <p className="mt-8 text-lg leading-relaxed text-muted">
          Mộc An lấy nhịp từ không gian sống Bắc Âu: nền kem ấm, chữ thanh thoát, ảnh lớn và những món nội thất có tuổi thọ dài hơn một mùa xu hướng.
        </p>
      </div>

      <div className="mt-14 grid gap-8 border-t border-line pt-12 md:grid-cols-3 lg:gap-10">
        {notes.map((note, index) => (
          <Reveal key={note.title} delay={index * 90}>
            <section className="flex h-full flex-col border border-line bg-cream">
              <div className="aspect-[4/5] overflow-hidden bg-sand">
                <img
                  src={note.image}
                  alt={note.alt}
                  className="h-full w-full object-cover transition duration-700 hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-6 sm:p-7">
                <span className="text-[10px] tracking-[0.22em] text-wood uppercase">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <h2 className="mt-2 font-serif text-3xl">{note.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">{note.text}</p>
              </div>
            </section>
          </Reveal>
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
