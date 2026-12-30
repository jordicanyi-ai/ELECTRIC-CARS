const motoBrands = {
    "Segway": {"origin": "Estados Unidos", "founded": "1999 (Segway)", "group": "Segway-Ninebot / Ninebot Limited", "about": "Segway nació en Bedford, Estados Unidos, en 1999, fundada por Dean Kamen. Su gama de ciclomotores eléctricos incluye la serie E y B.", "alliances": "Segway y Ninebot unieron sus operaciones en 2015. La división Segway Motors pertenece al grupo Segway-Ninebot.", "source": "https://motors.segway.com/aboutUs/", "researchSources": ["https://www.segway.com/explore/about-us.html", "https://www.segway.com/explore/about-segway.html"]},
    "Rieju": {"origin": "España", "founded": "1934", "group": "Rieju S.A.", "about": "Rieju nació en Figueres en 1934 como fabricante de accesorios para bicicletas y posteriormente desarrolló motocicletas. La Ray 7.7 es su propuesta eléctrica de tipo escúter.", "alliances": "Rieju es una empresa familiar española con sede en Figueres.", "source": "https://rieju.com/es/historia/"},
    "Askoll": {"origin": "Italia", "founded": "1978 (grupo); 2015 (movilidad)", "group": "Askoll EVA / Askoll Group", "about": "Askoll comenzó en Italia en 1978 fabricando motores eléctricos. En 2015 inició su actividad de movilidad eléctrica urbana con bicicletas y escúteres.", "alliances": "Askoll EVA forma parte del grupo tecnológico italiano Askoll.", "source": "https://www.askoll.com/en/who-we-are"},
    "Peugeot Motocycles": {"origin": "Francia", "founded": "1898", "group": "Peugeot Motocycles Groupe", "about": "Peugeot Motocycles tiene sus orígenes en 1898 y fabrica escúteres y motocicletas. Kisbee SE y e-Streetzone son sus propuestas eléctricas urbanas.", "alliances": "Peugeot Motocycles Groupe es propiedad de su equipo directivo desde la venta de Mutares en 2026.", "source": "https://www.peugeot-motocycles.es/brand/peugeot-motocycles"},

    "Flying Flea": {"origin": "India", "founded": "2024 (lanzamiento de la marca)", "group": "Royal Enfield / Eicher Motors", "about": "Flying Flea es la marca eléctrica de Royal Enfield. Su C6 de estilo clásico apuesta por una motocicleta ligera destinada a la movilidad urbana.", "alliances": "Flying Flea forma parte de Royal Enfield, perteneciente a Eicher Motors.", "source": "https://flyingflea.royalenfield.com/es/es/"},
    Yadea: {
        origin: 'China', founded: '2001', group: 'Yadea Group Holdings Ltd.',
        about: 'Yadea fabrica ciclomotores, motocicletas, bicicletas y otros vehículos eléctricos de dos ruedas. Inició su actividad comercial en España en 2022.',
        alliances: 'En España, la comercialización se realiza a través de Human Mobility S.A. y su red de distribuidores autorizados.',
        source: 'https://yadea.es/',
        researchSources: ['https://yadea.com/about-us','https://yadea.com/investor','https://prensa.yadea.es/nota/yadea-presenta-la-gama-de-scooters-y-patinetes-electricos-que-revolucionara-las-ciudades-espanolas-desde-este-verano/','https://yadea.es/aviso-legal/']
    },
    'Can-Am': {
        founded: '1973 (Can-Am)',
        alliances: 'Can-Am es una marca de BRP. Pulse y Origin comparten el sistema de propulsión eléctrico Rotax E-Power.',
        origin: 'Canadá', group: 'BRP',
        about: 'La gama eléctrica de carretera de Can-Am incluye la naked Pulse y la trail Origin.',
        source: 'https://can-am.brp.com/on-road/es/es/modelos.html'
    },
    KTM: {
        origin: 'Austria', founded: '1934 (origen de la empresa)', group: 'Bajaj Mobility AG',
        alliances: 'KTM AG forma parte de Bajaj Mobility AG y reúne las marcas KTM, Husqvarna Motorcycles y GASGAS.',
        about: 'KTM tiene su origen en el taller que Hans Trunkenpolz abrió en Mattighofen en 1934. La producción industrial de motocicletas comenzó en 1953. La Freeride E es su modelo eléctrico de enduro.',
        source: 'https://www.bajajmobility.com/en/die-gruppe/unsere-geschichte'
    },
    LiveWire: {
        founded: '2021 (lanzamiento de la marca)',
        group: 'Harley-Davidson',
        alliances: 'LiveWire forma parte del grupo Harley-Davidson y colabora con KYMCO en el desarrollo de su gama eléctrica.',
        origin: 'Estados Unidos',
        about: 'LiveWire fabrica motocicletas eléctricas de carretera. Su catálogo agrupa la familia S2 y la LiveWire ONE.',
        source: 'https://www.livewire.com/es-es'
    },
    Nerva: {
        origin: 'España', founded: '2022 (lanzamiento de la marca)', group: 'Nerva Eco S.L. · Grupo EFT',
        about: 'Marca española de escúteres eléctricos lanzada en 2022 con el EXE. Su gama abarca la movilidad urbana, los maxiescúteres GT y el reparto profesional.',
        alliances: 'Nerva forma parte del Grupo EFT, dedicado al almacenamiento de energía. Colabora con BYD en baterías y ensamblaje, y con Taro en componentes mecánicos.',
        source: 'https://nerva.eco/modelos',
        researchSources: ['https://nerva.eco/privacidad-nerva-app','https://mototaller.info/exe-ii-lift-y-cargo-la-ofensiva-electrica-de-nerva/','https://www.eldiario.es/euskadi/eldiariobrands-euskadi/bbva/nerva-scooters-electricas-150-kilometros-2-euros-conduccion-silenciosa-libre-emisiones-mantenimiento-reducido_1_12000670.html'],
        researchNote: 'La sociedad anterior Eco-Motion cambió su denominación a Nerva Eco en febrero de 2022 (BORME-A-2022-33-20). El año mostrado es el lanzamiento de la marca, no la constitución de la sociedad.'
    },
    NEXT: {
        origin: 'España', founded: '2017', group: 'NEXT Electric Motors S.L.',
        alliances: 'NEXT identifica a SVOLT como proveedor de la batería de la NX².',
        about: 'NEXT Motors comercializa escúteres eléctricos. Su NX² corresponde a la denominación de tipo V5.',
        source: 'https://wearenextmotors.com/products/nx2',
        researchSources: ['https://wearenextmotors.com/pages/quienes-somos','https://wearenextmotors.com/policies/legal-notice']
    },
    'Citroën': {
        origin: 'Francia', founded: '1919', group: 'Stellantis',
        about: 'Citroën fabrica automóviles y vehículos ligeros. El Ami es un cuadriciclo eléctrico urbano.',
        alliances: 'Citroën es una marca de Stellantis.',
        source: 'https://www.citroen.es/vehiculos-citroen/ami.html'
    },
    BMW: {
        origin: 'Alemania', founded: '1923 (primera moto BMW)', group: 'BMW Group',
        about: 'BMW Motorrad presentó su primera motocicleta, la R 32, en 1923. Su gama eléctrica urbana incluye los BMW CE 02 y CE 04.',
        source: 'https://www.bmw-motorrad.es/'
    },
    EFUN: {
        origin: 'China', founded: '2004 (fabricante)', group: 'EFUN Vehicle Co., Ltd.',
        alliances: 'En España, EFUN colabora con Ecomobility Green World desde 2015. En 2025 esta última unificó su marca comercial bajo EFUN.',
        about: 'EFUN nació en Xiamen en 2004 como fabricante de escúteres eléctricos. Su gama en España incluye las familias Pusa y Lion.',
        source: 'https://www.efunmotos.com/sobre-nosotros/'
    },
    Honda: {
        origin: 'Japón', founded: '1948', group: 'Honda Motor Co.',
        about: 'Honda fabrica motocicletas y automóviles. Su oferta eléctrica de dos ruedas incluye los scooters EM1 e: y CUV e: y la motocicleta WN7.',
        source: 'https://global.honda/en/investors/faq.html'
    },
    Kawasaki: {
        origin: 'Japón', founded: '1961 (primera moto de la marca)', group: 'Kawasaki Heavy Industries',
        about: 'Kawasaki Motors fabrica motocicletas de carretera y de competición. La Ninja e-1 y la Z e-1 son sus modelos de carretera 100 % eléctricos.',
        source: 'https://global.kawasaki.com/en/corp/profile/division/motorcycle_engine/history.html'
    },
    Piaggio: {
        alliances: 'Piaggio 1 forma parte de la oferta eléctrica del Grupo Piaggio, que también comercializa la Vespa Primavera Elettrica.',
        origin: 'Italia', founded: '1884', group: 'Grupo Piaggio',
        about: 'Piaggio nació en Génova y fabrica scooters y vehículos ligeros. La gama eléctrica Piaggio 1 incluye ciclomotores y una versión Active.',
        source: 'https://www.piaggiogroup.com/en/group/history'
    },
    Vespa: {
        alliances: 'Vespa es una marca del Grupo Piaggio, que también comercializa los scooters eléctricos Piaggio 1.',
        origin: 'Italia', founded: '1946', group: 'Grupo Piaggio',
        about: 'Vespa nació en Pontedera. Su gama eléctrica urbana incluye la Primavera Elettrica 70.',
        source: 'https://www.vespa.com/en_EN/vespa-world/news/vespa-80-years-of-an-icon/'
    },
    NIU: {
        origin: 'China', founded: '2014', group: 'Niu Technologies',
        about: 'Nacida en Pekín, NIU se especializa en movilidad eléctrica urbana. Sus familias NQi y MQi incluyen scooters conectados.',
        source: 'https://global.niu.com/en-us/about'
    },
    SEAT: {
        alliances: 'SEAT pertenece al Grupo Volkswagen y desarrolló el SEAT MÓ 125 en colaboración con Silence.',
        origin: 'España', founded: '1950 (SEAT)', group: 'Grupo Volkswagen',
        about: 'SEAT lanzó la línea de movilidad urbana SEAT MÓ en 2020. El MÓ 125 se desarrolló en colaboración con Silence.',
        source: 'https://www.seat.com/company/history/1950'
    },
    Silence: {
        alliances: 'Silence forma parte de ACCIONA y colaboró con SEAT en el desarrollo del MÓ 125.',
        origin: 'España', founded: '2012', group: 'ACCIONA',
        about: 'Con sede en Barcelona, Silence desarrolla vehículos eléctricos ligeros. Sus scooters utilizan baterías extraíbles con ruedas para facilitar su transporte.',
        source: 'https://www.silence.eco/es'
    },
    Stark: {
        origin: 'España (raíces suecas)', founded: '2020', group: 'Stark Future',
        about: 'Stark Future nació en el área de Barcelona y se especializa en motos eléctricas de altas prestaciones para motocross y enduro, como la familia Varg.',
        source: 'https://startupshub.catalonia.com/startup/barcelona/starkfuture/6603'
    },
    'Super Soco': {
        alliances: 'Vmoto unificó bajo su propia marca la oferta comercial que incluía a Super Soco.',
        origin: 'China', founded: '2015', group: 'Alianza comercial con Vmoto',
        about: 'Super Soco nació en Shanghái y se especializó en ciclomotores y motos eléctricas urbanas. En 2024, Vmoto unificó su gama comercial bajo la marca Vmoto.',
        source: 'https://vmoto.com/es/news/vmoto-soco-pasa-a-ser-vmoto-una-marca-unificada'
    },
    Talaria: {
        origin: 'China', founded: '1996 (fabricante)', group: 'Talaria Power Tech',
        about: 'Con sede en Chongqing, Talaria fabrica motos eléctricas ligeras para uso fuera del asfalto. Su gama incluye la Talaria Komodo.',
        source: 'https://www.talariaeu.com/about-us'
    },
    Velca: {
        origin: 'España', founded: '2020', group: 'Velca Motor',
        about: 'Velca nació en Madrid y comercializa motos eléctricas para desplazamientos urbanos e interurbanos, entre ellas el scooter Eon.',
        source: 'https://www.velcamotor.com/'
    },
    Vmoto: {
        alliances: 'Vmoto unificó bajo su propia marca la oferta comercial de Vmoto y Super Soco.',
        origin: 'Australia', founded: '2002', group: 'Vmoto Group',
        about: 'Fundada en Perth, Vmoto desarrolla ciclomotores y motocicletas eléctricas para movilidad urbana. Su catálogo incluye modelos como el Citi.',
        source: 'https://vmoto.com/es/news/vmoto-soco-pasa-a-ser-vmoto-una-marca-unificada'
    },
    Yamaha: {
        origin: 'Japón', founded: '1955', group: 'Yamaha Motor Co.',
        about: 'Yamaha Motor fabrica motos y scooters.',
        profileDetail: 'La familia NEO’S es su propuesta de ciclomotor eléctrico urbano con batería extraíble.',
        source: 'https://global.yamaha-motor.com/about/overview/'
    },
    Zero: {
        origin: 'Estados Unidos', founded: '2006', group: 'Zero Motorcycles',
        about: 'Zero Motorcycles nació en California y se especializa en motocicletas eléctricas. Su gama incluye modelos de carretera, como la SR/F, y de uso mixto.',
        source: 'https://zeromotorcycles.com/es-es/company'
    }
};

function motoBrandUrl(name) {
    return '/motos/?marca=' + encodeURIComponent(name);
}

function motoBrandLogo(name) {
    if (name === 'KTM') return '/img/logos/motos/ktm.webp?v=perfil-20261208';
    if (name === 'LiveWire') return '/img/logos/motos/livewire-oficial.webp';
    if (name === 'Can-Am') return '/img/logos/motos/can-am.svg';
    const logo = '/img/logos/motos/' + encodeURIComponent(name.toLowerCase().replaceAll(' ', '-')) + '.webp';
    return name === 'Yamaha' ? logo + '?v=yamaha-motor-2025' : logo;
}

function motoBrandFacts(brand) {
    return [
        ['País de origen', brand.origin],
        ['Fundación', brand.founded],
        ['Grupo o fabricante', brand.group]
    ].filter(([, value]) => value);
}
