import Image from 'next/image'
import Link from 'next/link'
import Socials from './socials'

export default function Footer() {
  return (
    <footer className="relative w-screen bottom-0 h-64 bg-primary-black flex justify-evenly items-center text-white">
      <Image src="/once.png" alt="Twiceworld Logo" width={156} height={156} />

      <div className="flex">
        <ul
          className="flex flex-col justify-center mx-4 w-25 before:content-[''] before:absolute before:bg-white before:w-0.5 
          before:h-37.5"
        >
          <li className="ml-4 hover:text-cream">
            <Link href="/">Home</Link>
          </li>
          <li className="ml-4 hover:text-cream">
            <Link href="/history">History</Link>
          </li>
          <li className="ml-4 hover:text-cream">
            <Link href="/discography">Discography</Link>
          </li>
        </ul>

        <Socials vertical={true} dark={false} />
      </div>
    </footer>
  )
}
