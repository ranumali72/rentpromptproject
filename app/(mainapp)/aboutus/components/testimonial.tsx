'use client';

import Image from 'next/image';

interface Client {
  name: string;
  logoUrl: string;
}

const clients: Client[] = [
  {
    name: 'AlphaNexis LLC',
    logoUrl: 'https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/alphanexis_logo.jpg',
  },
  {
    name: 'POPM CONSULTING',
    logoUrl: 'https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/Popm%20new%20Logo-04.png',
  },
  {
    name: 'Truly Digitally LLP',
    logoUrl: 'https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/d7080b7a-b80d-4fd4-9223-a44a11033abd.png',
  },
  {
    name: 'Quantic Cloud Technologies Pvt Ltd',
    logoUrl: 'https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/1630604292031.jpg',
  },
  {
    name: 'ADWALLZ OUTDOOR ADVERTISING Pvt Ltd',
    logoUrl: 'https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/cropped-adwallz-logo-99x66.png',
  },
  {
    name: 'Learning Curve Technologies Bangalore Pvt Ltd',
    logoUrl: 'https://pub-8e6c4510cd754e5f87d370aeac8e4579.r2.dev/learning_curve_technologies_cover.jpeg.jpg',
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
            {clients.map((client, i) => (
              <div key={i} className="px-3 md:w-1/3">
                <div className="w-full mx-auto rounded-lg bg-indigo-700 border border-indigo-600 p-5 text-gray-800 font-light mb-6 transition-all hover:shadow-lg hover:scale-105 transform">
                  <div className="w-full flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full overflow-hidden bg-white border border-gray-200 flex items-center justify-center">
                      <Image
                        src={client.logoUrl}
                        alt={client.name}
                        width={64} 
                        height={64} 
                        className="object-cover object-fit aspect-square h-full w-full" 
                      />
                    </div>
                    <div className="flex-grow pl-3">
                      <h6 className="font-bold text-sm uppercase text-gray-100">
                        {client.name}
                      </h6>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>
    </div>
  );
};

export default AboutUsClients;
