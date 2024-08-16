import React from 'react';
import './index.scss'

const Custom_test = ({ }) => {
  return (
<>
<section className="c-card c-card--default">
      <form action="/project/18/camera/update/" method="post" className="do-not-print">
        <button className="icon icon-destructive" title="Remove from project">
          {/* <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="20" height="20">
            <path fillRule="evenodd" d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z"></path>
          </svg> */}
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="20" height="20">
              <path fillRule="evenodd" d="M8 1.5a.75.75 0 01.75.75v5.5h5.5a.75.75 0 010 1.5h-5.5v5.5a.75.75 0 01-1.5 
                0v-5.5h-5.5a.75.75 0 010-1.5h5.5v-5.5A.75.75 0 018 1.5z">
                </path>
          </svg>
        </button>
      </form>
      <a href="/roll/373/">
        <section className="c-card__name">Create Prompts</section>
        {/* <section className={`c-reminder ${filmClass}`}>
          {iso && <div className="c-reminder__iso" aria-label={`${type} film with ISO of ${iso}`} title={`${type} film with ISO of ${iso}`}>{iso}</div>}
          <ul className="c-reminder__meta">
            {type && <li className="type">{type}</li>}
            {pushPull && <li className="push_pull" title="title" Push 2 stops`}>{pushPull} +2</li>}
          </ul>
        </section> */}
      </a>
    </section>





<section className="c-card c-card--default">
<form action="/project/18/camera/update/" method="post" className="do-not-print">
  <button className="icon icon-destructive" title="Remove from project">
    {/* <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="20" height="20">
      <path fillRule="evenodd" d="M3.72 3.72a.75.75 0 011.06 0L8 6.94l3.22-3.22a.75.75 0 111.06 1.06L9.06 8l3.22 3.22a.75.75 0 11-1.06 1.06L8 9.06l-3.22 3.22a.75.75 0 01-1.06-1.06L6.94 8 3.72 4.78a.75.75 0 010-1.06z"></path>
    </svg> */}
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="20" height="20">
        <path fillRule="evenodd" d="M8 1.5a.75.75 0 01.75.75v5.5h5.5a.75.75 0 010 1.5h-5.5v5.5a.75.75 0 01-1.5 
          0v-5.5h-5.5a.75.75 0 010-1.5h5.5v-5.5A.75.75 0 018 1.5z">
          </path>
    </svg>
  </button>
</form>
<a href="/roll/373/">
  <section className="c-card__name">Create Prompts</section>
  {/* <section className={`c-reminder ${filmClass}`}>
    {iso && <div className="c-reminder__iso" aria-label={`${type} film with ISO of ${iso}`} title={`${type} film with ISO of ${iso}`}>{iso}</div>}
    <ul className="c-reminder__meta">
      {type && <li className="type">{type}</li>}
      {pushPull && <li className="push_pull" title="title" Push 2 stops`}>{pushPull} +2</li>}
    </ul>
  </section> */}
</a>
</section>

</>
  );
};

const CameraCard = () => {
  const cards = [
    {
      name: 'Leica M6',
      iso: '3200',
      type: 'B&W',
      pushPull: '800',
      filmClass: 'c-reminder--bw',
    },
    {
      name: 'Mamiya RZ67',
      iso: '400',
      type: 'C41',
      filmClass: 'c-reminder--c41',
    },
    {
      name: 'Big long camera name that\'s way too long here ok not bad',
      iso: '100',
      type: 'E6',
      filmClass: 'c-reminder--e6',
    },
    {
      name: 'Empty',
      filmClass: 'c-reminder--empty',
    },
  ];

  return (
    <section>
      {cards.map((card, index) => (
        <CameraCard key={index} {...card} />
      ))}
    </section>
  );
};

export default Custom_test;
