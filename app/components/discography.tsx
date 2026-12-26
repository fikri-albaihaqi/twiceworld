import Image from 'next/image'
import Link from 'next/link'
import { DiscographyType } from '../lib/types/firebase'

const Discography = ({
  album,
  admin,
}: {
  album: DiscographyType
  admin: boolean
}) => {
  return (
    <Link
      href={
        admin
          ? `/admin/discography/detail/${album.id}`
          : `/discography/${album.id}`
      }
      className="relative w-37.5 h-37.5 md:w-50 md:h-50 lg:w-60 lg:h-60 xl:w-75 xl:h-75 2xl:w-115 2xl:h-115 my-4 mx-2 group"
    >
      <div className="w-full h-full flex flex-col justify-center items-center bg-transparent">
        <div className="absolute z-10 text-center">
          <h1
            className="text-gray-950 text-center text-2xl font-bold opacity-0 group-hover:opacity-100 transition-all duration-500 
                  ease-in-out"
          >
            {album.name}
          </h1>
          <p
            className="text-gray-950 text-base font-bold opacity-0 group-hover:opacity-100 transition-all duration-500 
                  ease-in-out"
          >
            {album.releaseDate.toString()}
          </p>
        </div>
        <div
          className="absolute z-10 bg-white w-full h-full group-hover:blur-xs transition-all duration-250 ease-in-out
                  opacity-0 group-hover:opacity-20"
        ></div>
      </div>
      <Image
        src={album.image}
        alt={album.name}
        fill={true}
        className="group-hover:blur-xs transition-all duration-250 ease-in-out"
      />
    </Link>
  )
}

export default Discography
