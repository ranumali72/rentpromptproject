'use client';

import Image from 'next/image';

interface Client {
  name: string;
  logoUrl: string;
  description: string;
}

const clients: Client[] = [
  {
    name: 'Quantic',
    logoUrl: '/img/testimonials/Quantic.jpeg',
    description: 'A leading AI-driven platform focusing on enhancing business productivity with innovative solutions.',
  },
  {
    name: 'LCT',
    logoUrl: '/img/testimonials/LCT.jpeg',
    description: 'A partner in cutting-edge technological solutions for finance and analytics.',
  },
  {
    name: 'AlphaNexis',
    logoUrl: '/img/testimonials/AlphaNexis.jpeg',
    description: 'Helping industries optimize their business operations with scalable AI applications.',
  },
  {
    name: 'Adwalz',
    logoUrl: '/img/testimonials/Adwalz.jpeg',
    description: 'A digital marketing agency transforming businesses with data-driven strategies.',
  },
  {
    name: 'Popm',
    logoUrl: '/img/testimonials/Popm.jpeg',
    description: 'An innovative social platform shaping new experiences in online communication.',
  },
  {
    name: 'DDZone',
    logoUrl: '/img/testimonials/DDZone.jpeg',
    description: 'A technology consulting firm specializing in AI and blockchain solutions.',
  },
];

const AboutUsClients = () => {
  return (
    <div className="min-w-screen min-h-screen flex items-center justify-center py-5">
      <div className="w-full px-5 py-16 md:py-24 text-gray-800">
        <div className="w-full max-w-6xl mx-auto">
          <div className="text-center mx-auto">
            <h2 className="text-3xl sm:text-4xl font-bold text-transparent bg-gradient-to-b from-white to-gray-400 bg-clip-text mb-4">
              Our Happy Clients, Partners, and Engineers
            </h2>
            <div className="text-center mb-10">
              <span className="inline-block w-1 h-1 rounded-full bg-indigo-500 ml-1"></span>
              <span className="inline-block w-3 h-1 rounded-full bg-indigo-500 ml-1"></span>
              <span className="inline-block w-40 h-1 rounded-full bg-indigo-500"></span>
              <span className="inline-block w-3 h-1 rounded-full bg-indigo-500 ml-1"></span>
              <span className="inline-block w-1 h-1 rounded-full bg-indigo-500 ml-1"></span>
            </div>
          </div>

          <div className="-mx-3 md:flex flex-wrap">
            {clients.map((client, i) => {
              const useObjectCover = client.name === 'DDZone' || client.name === 'AlphaNexis';
              return (
                <div key={i} className="px-3 md:w-1/3">
                  <div className="w-full mx-auto rounded-lg bg-indigo-700 border border-indigo-600 p-5 text-gray-800 font-light mb-6 transition-all hover:shadow-lg hover:scale-105 transform">
                    <div className="w-full flex mb-4 items-center">
                      <div
                        className={`overflow-hidden w-16 h-16 bg-white border border-gray-200 ${
                          useObjectCover ? '' : 'p-1'
                        } flex items-center justify-center rounded-full`}
                      >
                        <Image
                          src={client.logoUrl}
                          alt={client.name}
                          width={64}
                          height={64}
                          className={`w-full h-full ${useObjectCover ? 'object-cover' : 'object-contain'}`}
                        />
                      </div>
                      <div className="flex-grow pl-3">
                        <h6 className="font-bold text-sm uppercase text-gray-100">{client.name}</h6>
                      </div>
                    </div>
                    <div className="w-full">
                      <p className="text-sm leading-tight">
                        <span className="text-lg leading-none italic font-bold text-gray-300 mr-1">
                          &quot;{' '}
                        </span>
                        <span className="text-gray-300">{client.description}</span>
                        <span className="text-lg leading-none italic font-bold text-gray-300 ml-1">
                          &quot;
                        </span>
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutUsClients;