// Plain-language summaries of the Privacy and Terms pages, for visitors who read another language.
// The English pages (/privacy/ and /terms/) are the full text and are the ones that govern.
import type { Locale } from './config';

export interface LegalSection { h: string; p?: string; items?: string[] }
export interface LegalPage { title: string; description: string; crumb: string; h1: string; lead: string; sections: LegalSection[] }
export interface LegalText {
  updated: string; // "Last updated {date}"
  notice: string; // this is a summary; the English text governs
  fullLink: string; // link text to the full English page
  cookieBtn: string;
  privacy: LegalPage;
  terms: LegalPage;
}

export const legalUpdated = '25 November 2026';

export const legal: Record<Exclude<Locale, 'en'>, LegalText> = {
  fr: {
    updated: 'Dernière mise à jour : 25 novembre 2026',
    notice: 'Ceci est un résumé en langage simple, pour vous aider à comprendre. Le texte complet est en anglais et c’est lui qui fait foi.',
    fullLink: 'Lire le texte complet en anglais',
    cookieBtn: 'Paramètres des cookies',
    privacy: {
      title: 'Confidentialité et cookies, résumé | Isogun Labs',
      description: 'Résumé en français de la façon dont Isogun Labs traite vos informations : le formulaire de contact, les cookies d’analyse, les services utilisés et vos droits.',
      crumb: 'Confidentialité et cookies',
      h1: 'Confidentialité et cookies',
      lead: 'L’essentiel de ce que nous collectons, pourquoi, et les choix dont vous disposez.',
      sections: [
        { h: 'Qui nous sommes', p: 'Isogun Labs exploite ce site depuis Ibadan, État d’Oyo, Nigeria, 200132. Pour toute question ou demande concernant vos informations, écrivez à {email}. Nous ne vendons pas vos informations.' },
        { h: 'Ce que nous collectons', items: [
          'Demandes. Si vous utilisez le formulaire de contact, nous recevons les informations saisies, comme votre nom, votre e-mail et votre projet. Nous les utilisons uniquement pour vous répondre et les supprimons à votre demande.',
          'Avis et inscriptions. Si vous nous envoyez un avis ou demandez notre checklist gratuite, nous recevons ce que vous saisissez, comme votre nom, vos mots et votre e-mail. Nous l’utilisons pour vous remercier, vous envoyer ce que vous avez demandé et, si vous avez accepté, publier votre avis ou envoyer des conseils sur les sites web. Vous pouvez demander sa suppression à tout moment.',
          'Analyse. Google Analytics, qui dépose des cookies, nous indique quelles pages sont utiles : pages vues, localisation approximative et appareil. Vous pouvez le désactiver à tout moment avec « Refuser » dans la fenêtre des cookies ou dans les paramètres des cookies.',
          'Hébergement. Comme tout site web, l’hébergeur reçoit votre adresse IP lorsqu’une page se charge.',
        ] },
        { h: 'Qui d’autre y a accès', p: 'Formspree, Resend, Telegram, Cloudflare et Zoho Mail nous aident à recevoir vos demandes et à y répondre. Google fournit l’analyse et GitHub héberge le site. Chacun a sa propre politique de confidentialité, et certains sont établis hors de votre pays, notamment aux États-Unis.' },
        { h: 'Vos droits', p: 'Vous pouvez nous demander de vous montrer, de corriger ou de supprimer ce que nous détenons sur vous, et retirer votre consentement à tout moment. Écrivez à {email}. Vous pouvez aussi saisir l’autorité de protection des données de votre pays.' },
      ],
    },
    terms: {
      title: 'Conditions de service, résumé | Isogun Labs',
      description: 'Résumé en français des conditions pour travailler avec Isogun Labs : le plan écrit, le paiement, les modifications, la propriété du travail livré et la gestion des problèmes.',
      crumb: 'Conditions de service',
      h1: 'Conditions de service',
      lead: 'La version simple de notre façon de travailler ensemble. Le plan écrit de votre projet prime toujours.',
      sections: [
        { h: 'À propos de ces conditions', p: 'Ces conditions s’appliquent lorsque Isogun Labs, basée à Ibadan, État d’Oyo, Nigeria, crée pour vous un site web, une application web ou un autre logiciel. Chaque projet a aussi un plan écrit et un devis. En cas de différence entre le plan et ces conditions, le plan l’emporte.' },
        { h: 'Le plan écrit', p: 'Avant le début du travail, nous vous remettons un plan écrit qui indique les pages et les fonctionnalités, le calendrier, le prix et ce qui n’est pas inclus. Tout travail hors plan est chiffré avant d’être réalisé.' },
        { h: 'Paiement', p: 'Les montants et leurs échéances figurent dans votre plan écrit. Les frais payés à d’autres prestataires, comme un nom de domaine ou l’hébergement, sont indiqués dans le plan et ne font pas partie de nos honoraires.' },
        { h: 'Modifications', p: 'Vous voyez tôt un aperçu fonctionnel et pouvez demander des modifications. Le plan indique combien de séries de modifications sont incluses. Les suivantes sont chiffrées séparément.' },
        { h: 'Ce dont nous avons besoin de vous', p: 'Textes, photos, accès et décisions arrivent à temps, de la part d’une seule personne qui a le dernier mot. S’ils sont en retard, le calendrier glisse d’autant.' },
        { h: 'À qui appartient le travail terminé', p: 'Une fois le projet payé en totalité, vous possédez le site terminé et le code que nous avons écrit pour lui. Votre domaine reste enregistré à votre nom. Les outils, polices, images et licences de tiers gardent leurs propres conditions. Nous pouvons présenter le travail terminé dans notre portfolio, sauf si vous nous le demandez autrement.' },
        { h: 'Après le lancement', p: 'Nous corrigeons les erreurs de notre propre travail pendant la période indiquée dans votre plan. Les mises à jour et l’assistance continues sont possibles avec un plan de maintenance facultatif.' },
        { h: 'En cas de problème', p: 'Nous ne sommes pas responsables des pannes ou changements chez d’autres prestataires, comme l’hébergement, le paiement ou la messagerie. Rien dans ces conditions ne limite les droits que la loi vous donne. Si vous êtes mécontent, dites-le-nous d’abord à {email} et nous chercherons avec vous à régler le problème.' },
        { h: 'Droit applicable', p: 'Ces conditions sont régies par les lois de la République fédérale du Nigeria, sauf indication contraire dans votre plan écrit.' },
      ],
    },
  },
  es: {
    updated: 'Última actualización: 25 de noviembre de 2026',
    notice: 'Este es un resumen en lenguaje sencillo, para ayudarte a entender. El texto completo está en inglés y es el que prevalece.',
    fullLink: 'Leer el texto completo en inglés',
    cookieBtn: 'Ajustes de cookies',
    privacy: {
      title: 'Privacidad y cookies, resumen | Isogun Labs',
      description: 'Resumen en español de cómo Isogun Labs trata tu información: el formulario de contacto, las cookies de analítica, los servicios que usamos y tus derechos.',
      crumb: 'Privacidad y cookies',
      h1: 'Privacidad y cookies',
      lead: 'Lo esencial de lo que recopilamos, por qué, y las opciones que tienes.',
      sections: [
        { h: 'Quiénes somos', p: 'Isogun Labs gestiona este sitio web desde Ibadan, Estado de Oyo, Nigeria, 200132. Para cualquier pregunta o solicitud sobre tu información, escribe a {email}. No vendemos tu información.' },
        { h: 'Qué recopilamos', items: [
          'Consultas. Si usas el formulario de contacto, recibimos los datos que introduces, como tu nombre, correo y proyecto. Los usamos solo para responderte y los eliminamos cuando lo pidas.',
          'Opiniones y suscripciones. Si nos envías una opinión o pides nuestra lista de comprobación gratuita, recibimos lo que introduces, como tu nombre, tus palabras y tu correo. Lo usamos para darte las gracias, enviarte lo que pediste y, si lo aceptaste, publicar tu opinión o enviarte consejos sobre sitios web. Puedes pedir que lo eliminemos en cualquier momento.',
          'Analítica. Google Analytics, que instala cookies, nos dice qué páginas son útiles: páginas vistas, ubicación aproximada y dispositivo. Puedes desactivarlo en cualquier momento con Rechazar en el aviso de cookies o en Ajustes de cookies.',
          'Alojamiento. Como cualquier sitio web, el proveedor de alojamiento recibe tu dirección IP cuando se carga una página.',
        ] },
        { h: 'Quién más lo gestiona', p: 'Formspree, Resend, Telegram, Cloudflare y Zoho Mail nos ayudan a recibir y responder consultas. Google ofrece la analítica y GitHub aloja el sitio. Cada uno tiene su propio aviso de privacidad, y algunos están fuera de tu país, incluido Estados Unidos.' },
        { h: 'Tus derechos', p: 'Puedes pedirnos que te mostremos, corrijamos o eliminemos lo que tenemos sobre ti, y puedes retirar tu consentimiento en cualquier momento. Escribe a {email}. También puedes reclamar ante la autoridad de protección de datos de tu país.' },
      ],
    },
    terms: {
      title: 'Términos del servicio, resumen | Isogun Labs',
      description: 'Resumen en español de los términos para trabajar con Isogun Labs: el plan escrito, el pago, los cambios, quién es el propietario del trabajo terminado y cómo tratamos los problemas.',
      crumb: 'Términos del servicio',
      h1: 'Términos del servicio',
      lead: 'La versión sencilla de cómo trabajamos juntos. El plan escrito de tu proyecto siempre prevalece.',
      sections: [
        { h: 'Sobre estos términos', p: 'Estos términos se aplican cuando Isogun Labs, con sede en Ibadan, Estado de Oyo, Nigeria, crea para ti un sitio web, una aplicación web u otro software. Cada proyecto tiene además un plan escrito y un presupuesto. Si el plan y estos términos difieren, prevalece el plan.' },
        { h: 'El plan escrito', p: 'Antes de empezar, te damos un plan escrito con las páginas y funciones, el calendario, el precio y lo que no está incluido. El trabajo fuera del plan se presupuesta antes de hacerlo.' },
        { h: 'Pago', p: 'Los importes y las fechas de pago están en tu plan escrito. Los costes que se pagan a otros proveedores, como un nombre de dominio o el alojamiento, figuran en el plan y no forman parte de nuestros honorarios.' },
        { h: 'Cambios', p: 'Ves pronto una vista previa funcional y puedes pedir cambios. El plan indica cuántas rondas de cambios están incluidas. Los cambios adicionales se presupuestan aparte.' },
        { h: 'Qué necesitamos de ti', p: 'Textos, fotos, accesos y decisiones llegan a tiempo y de una sola persona que tiene la última palabra. Si se retrasan, el calendario se mueve el mismo tiempo.' },
        { h: 'De quién es el trabajo terminado', p: 'Cuando el proyecto está pagado por completo, eres propietario del sitio terminado y del código que escribimos para él. Tu dominio sigue registrado a tu nombre. Las herramientas, fuentes, imágenes y licencias de terceros mantienen sus propios términos. Podemos mostrar el trabajo terminado en nuestro portafolio, salvo que nos pidas lo contrario.' },
        { h: 'Después del lanzamiento', p: 'Corregimos los errores de nuestro propio trabajo durante el periodo indicado en tu plan. Las actualizaciones y el soporte continuos están disponibles con un plan de mantenimiento opcional.' },
        { h: 'Si algo sale mal', p: 'No somos responsables de caídas o cambios en otros proveedores, como el alojamiento, los pagos o el correo. Nada de estos términos limita los derechos que tengas por ley. Si no estás satisfecho, díselo primero a {email} y trabajaremos contigo para solucionarlo.' },
        { h: 'Ley aplicable', p: 'Estos términos se rigen por las leyes de la República Federal de Nigeria, salvo que tu plan escrito diga otra cosa.' },
      ],
    },
  },
  de: {
    updated: 'Zuletzt aktualisiert: 25. November 2026',
    notice: 'Dies ist eine Zusammenfassung in einfacher Sprache, zum besseren Verständnis. Der vollständige Text ist auf Englisch und maßgeblich.',
    fullLink: 'Den vollständigen englischen Text lesen',
    cookieBtn: 'Cookie-Einstellungen',
    privacy: {
      title: 'Datenschutz und Cookies, Zusammenfassung | Isogun Labs',
      description: 'Zusammenfassung auf Deutsch, wie Isogun Labs mit Ihren Daten umgeht: das Kontaktformular, Analyse-Cookies, die genutzten Dienste und Ihre Rechte.',
      crumb: 'Datenschutz und Cookies',
      h1: 'Datenschutz und Cookies',
      lead: 'Das Wichtigste dazu, was wir erheben, warum, und welche Wahlmöglichkeiten Sie haben.',
      sections: [
        { h: 'Wer wir sind', p: 'Isogun Labs betreibt diese Website aus Ibadan, Bundesstaat Oyo, Nigeria, 200132. Bei Fragen oder Anliegen zu Ihren Daten schreiben Sie an {email}. Wir verkaufen Ihre Daten nicht.' },
        { h: 'Was wir erheben', items: [
          'Anfragen. Wenn Sie das Kontaktformular nutzen, erhalten wir Ihre Angaben, etwa Name, E-Mail und Projekt. Wir nutzen sie nur, um Ihnen zu antworten, und löschen sie auf Wunsch.',
          'Bewertungen und Anmeldungen. Wenn Sie uns eine Bewertung senden oder unsere kostenlose Checkliste anfordern, erhalten wir Ihre Eingaben, etwa Name, Ihre Worte und E-Mail. Wir nutzen sie, um uns zu bedanken, Ihnen das Angeforderte zu schicken und, wenn Sie zugestimmt haben, Ihre Bewertung zu veröffentlichen oder Website-Tipps zu senden. Sie können jederzeit um Löschung bitten.',
          'Analyse. Google Analytics, das Cookies setzt, zeigt uns, welche Seiten nützlich sind: aufgerufene Seiten, ungefährer Standort und Gerät. Sie können es jederzeit mit Ablehnen im Cookie-Hinweis oder in den Cookie-Einstellungen ausschalten.',
          'Hosting. Wie bei jeder Website erhält der Hosting-Anbieter Ihre IP-Adresse, wenn eine Seite geladen wird.',
        ] },
        { h: 'Wer sonst damit umgeht', p: 'Formspree, Resend, Telegram, Cloudflare und Zoho Mail helfen uns, Anfragen zu empfangen und zu beantworten. Google liefert die Analyse und GitHub hostet die Website. Jeder hat eine eigene Datenschutzerklärung, und einige sitzen außerhalb Ihres Landes, unter anderem in den USA.' },
        { h: 'Ihre Rechte', p: 'Sie können uns bitten, Ihnen zu zeigen, was wir über Sie gespeichert haben, es zu berichtigen oder zu löschen, und Sie können Ihre Einwilligung jederzeit widerrufen. Schreiben Sie an {email}. Sie können sich auch bei der Datenschutzbehörde Ihres Landes beschweren.' },
      ],
    },
    terms: {
      title: 'Nutzungsbedingungen, Zusammenfassung | Isogun Labs',
      description: 'Zusammenfassung auf Deutsch der Bedingungen für die Zusammenarbeit mit Isogun Labs: der schriftliche Plan, Zahlung, Änderungen, wem das fertige Werk gehört und wie wir mit Problemen umgehen.',
      crumb: 'Nutzungsbedingungen',
      h1: 'Nutzungsbedingungen',
      lead: 'Die einfache Fassung, wie wir zusammenarbeiten. Der schriftliche Plan für Ihr Projekt hat immer Vorrang.',
      sections: [
        { h: 'Über diese Bedingungen', p: 'Diese Bedingungen gelten, wenn Isogun Labs mit Sitz in Ibadan, Bundesstaat Oyo, Nigeria, für Sie eine Website, Web-App oder andere Software baut. Jedes Projekt hat außerdem einen schriftlichen Plan und ein Angebot. Weichen Plan und Bedingungen ab, gilt der Plan.' },
        { h: 'Der schriftliche Plan', p: 'Vor Arbeitsbeginn erhalten Sie einen schriftlichen Plan mit den Seiten und Funktionen, dem Zeitplan, dem Preis und dem, was nicht enthalten ist. Arbeiten außerhalb des Plans werden vorab angeboten.' },
        { h: 'Zahlung', p: 'Die Beträge und ihre Fälligkeiten stehen in Ihrem schriftlichen Plan. Laufende Kosten bei anderen Anbietern, etwa für Domain oder Hosting, sind im Plan aufgeführt und nicht Teil unseres Honorars.' },
        { h: 'Änderungen', p: 'Sie sehen früh eine funktionierende Vorschau und können Änderungen wünschen. Der Plan nennt, wie viele Änderungsrunden enthalten sind. Weitere Änderungen werden gesondert angeboten.' },
        { h: 'Was wir von Ihnen brauchen', p: 'Texte, Fotos, Zugänge und Entscheidungen kommen pünktlich und von einer Person, die das letzte Wort hat. Verzögern sie sich, verschiebt sich der Zeitplan um dieselbe Zeit.' },
        { h: 'Wem das fertige Werk gehört', p: 'Sobald das Projekt vollständig bezahlt ist, gehören Ihnen die fertige Website und der von uns dafür geschriebene Code. Ihre Domain bleibt auf Ihren Namen registriert. Tools, Schriften, Bilder und Lizenzen Dritter behalten ihre eigenen Bedingungen. Wir dürfen das fertige Werk in unserem Portfolio zeigen, sofern Sie uns nichts anderes sagen.' },
        { h: 'Nach dem Launch', p: 'Wir beheben Fehler in unserer eigenen Arbeit für den in Ihrem Plan genannten Zeitraum. Laufende Updates und Support gibt es über einen optionalen Pflegeplan.' },
        { h: 'Wenn etwas schiefgeht', p: 'Wir haften nicht für Ausfälle oder Änderungen bei anderen Anbietern, etwa Hosting, Zahlung oder E-Mail. Nichts in diesen Bedingungen schränkt Rechte ein, die Sie gesetzlich haben. Wenn Sie unzufrieden sind, sagen Sie es uns zuerst unter {email}, und wir bringen es gemeinsam mit Ihnen in Ordnung.' },
        { h: 'Anwendbares Recht', p: 'Diese Bedingungen unterliegen dem Recht der Bundesrepublik Nigeria, sofern Ihr schriftlicher Plan nichts anderes festlegt.' },
      ],
    },
  },
  pt: {
    updated: 'Última atualização: 25 de novembro de 2026',
    notice: 'Este é um resumo em linguagem simples, para o ajudar a perceber. O texto completo está em inglês e é o que prevalece.',
    fullLink: 'Ler o texto completo em inglês',
    cookieBtn: 'Definições de cookies',
    privacy: {
      title: 'Privacidade e cookies, resumo | Isogun Labs',
      description: 'Resumo em português de como a Isogun Labs trata as suas informações: o formulário de contacto, os cookies de análise, os serviços que usamos e os seus direitos.',
      crumb: 'Privacidade e cookies',
      h1: 'Privacidade e cookies',
      lead: 'O essencial sobre o que recolhemos, porquê, e as escolhas que tem.',
      sections: [
        { h: 'Quem somos', p: 'A Isogun Labs gere este site a partir de Ibadan, Estado de Oyo, Nigéria, 200132. Para qualquer pergunta ou pedido sobre as suas informações, escreva para {email}. Não vendemos as suas informações.' },
        { h: 'O que recolhemos', items: [
          'Pedidos. Se usar o formulário de contacto, recebemos os dados que introduz, como o nome, o e-mail e o projeto. Usamo-los apenas para lhe responder e eliminamo-los quando o pedir.',
          'Opiniões e inscrições. Se nos enviar uma opinião ou pedir a nossa checklist gratuita, recebemos o que introduz, como o nome, as suas palavras e o e-mail. Usamo-lo para agradecer, enviar o que pediu e, se concordou, publicar a sua opinião ou enviar dicas sobre sites. Pode pedir a sua remoção a qualquer momento.',
          'Análise. O Google Analytics, que define cookies, diz-nos que páginas são úteis: páginas vistas, localização aproximada e dispositivo. Pode desativá-lo a qualquer momento com Recusar no aviso de cookies ou em Definições de cookies.',
          'Alojamento. Como qualquer site, o alojamento recebe o seu endereço IP quando uma página carrega.',
        ] },
        { h: 'Quem mais trata os dados', p: 'A Formspree, a Resend, o Telegram, a Cloudflare e o Zoho Mail ajudam-nos a receber e responder a pedidos. A Google fornece a análise e o GitHub aloja o site. Cada um tem o seu próprio aviso de privacidade, e alguns ficam fora do seu país, incluindo nos Estados Unidos.' },
        { h: 'Os seus direitos', p: 'Pode pedir-nos que mostremos, corrijamos ou eliminemos o que temos sobre si, e pode retirar o seu consentimento a qualquer momento. Escreva para {email}. Pode também apresentar queixa à autoridade de proteção de dados do seu país.' },
      ],
    },
    terms: {
      title: 'Termos de serviço, resumo | Isogun Labs',
      description: 'Resumo em português dos termos para trabalhar com a Isogun Labs: o plano escrito, o pagamento, as alterações, a quem pertence o trabalho concluído e como tratamos os problemas.',
      crumb: 'Termos de serviço',
      h1: 'Termos de serviço',
      lead: 'A versão simples de como trabalhamos em conjunto. O plano escrito do seu projeto prevalece sempre.',
      sections: [
        { h: 'Sobre estes termos', p: 'Estes termos aplicam-se quando a Isogun Labs, sediada em Ibadan, Estado de Oyo, Nigéria, cria para si um site, uma aplicação web ou outro software. Cada projeto tem também um plano escrito e um orçamento. Se o plano e estes termos diferirem, prevalece o plano.' },
        { h: 'O plano escrito', p: 'Antes de o trabalho começar, entregamos-lhe um plano escrito com as páginas e funcionalidades, o calendário, o preço e o que não está incluído. O trabalho fora do plano é orçamentado antes de o fazermos.' },
        { h: 'Pagamento', p: 'Os valores e as datas de pagamento constam do seu plano escrito. Os custos pagos a outros prestadores, como um nome de domínio ou o alojamento, estão listados no plano e não fazem parte dos nossos honorários.' },
        { h: 'Alterações', p: 'Vê cedo uma pré-visualização funcional e pode pedir alterações. O plano indica quantas rondas de alterações estão incluídas. As alterações seguintes são orçamentadas à parte.' },
        { h: 'O que precisamos de si', p: 'Textos, fotografias, acessos e decisões chegam a tempo e de uma só pessoa que tem a palavra final. Se se atrasarem, o calendário avança o mesmo tempo.' },
        { h: 'A quem pertence o trabalho concluído', p: 'Quando o projeto estiver pago na totalidade, é proprietário do site concluído e do código que escrevemos para ele. O seu domínio continua registado em seu nome. Ferramentas, tipos de letra, imagens e licenças de terceiros mantêm os seus próprios termos. Podemos mostrar o trabalho concluído no nosso portefólio, a menos que nos peça o contrário.' },
        { h: 'Depois do lançamento', p: 'Corrigimos os erros do nosso próprio trabalho durante o período indicado no seu plano. As atualizações e o apoio contínuos estão disponíveis num plano de manutenção opcional.' },
        { h: 'Se algo correr mal', p: 'Não somos responsáveis por falhas ou alterações noutros prestadores, como o alojamento, os pagamentos ou o e-mail. Nada nestes termos limita os direitos que tenha por lei. Se estiver insatisfeito, diga-nos primeiro para {email} e trabalharemos consigo para resolver.' },
        { h: 'Lei aplicável', p: 'Estes termos regem-se pelas leis da República Federal da Nigéria, salvo se o seu plano escrito disser outra coisa.' },
      ],
    },
  },
  sw: {
    updated: 'Imesasishwa mara ya mwisho: 25 Novemba 2026',
    notice: 'Huu ni muhtasari kwa lugha rahisi, kukusaidia kuelewa. Maandishi kamili yako kwa Kiingereza na ndiyo yanayotawala.',
    fullLink: 'Soma maandishi kamili kwa Kiingereza',
    cookieBtn: 'Mipangilio ya vidakuzi',
    privacy: {
      title: 'Faragha na vidakuzi, muhtasari | Isogun Labs',
      description: 'Muhtasari kwa Kiswahili wa jinsi Isogun Labs inavyoshughulikia taarifa zako: fomu ya mawasiliano, vidakuzi vya uchanganuzi, huduma tunazotumia na haki zako.',
      crumb: 'Faragha na vidakuzi',
      h1: 'Faragha na vidakuzi',
      lead: 'Kiini cha tunachokusanya, kwa nini, na chaguo ulizonazo.',
      sections: [
        { h: 'Sisi ni nani', p: 'Isogun Labs inaendesha tovuti hii kutoka Ibadan, Jimbo la Oyo, Nigeria, 200132. Kwa swali au ombi lolote kuhusu taarifa zako, andika kwa {email}. Hatuuzi taarifa zako.' },
        { h: 'Tunachokusanya', items: [
          'Maombi. Ukitumia fomu ya mawasiliano, tunapokea maelezo unayoweka, kama jina, barua pepe na mradi wako. Tunayatumia tu kukujibu, na tunayafuta ukiomba.',
          'Maoni na usajili. Ukitutumia maoni au kuomba orodha hakiki yetu ya bure, tunapokea unachoweka, kama jina lako, maneno yako na barua pepe. Tunatumia kukushukuru, kukutumia ulichoomba na, ikiwa ulikubali, kuchapisha maoni yako au kutuma vidokezo vya tovuti. Unaweza kuomba kuviondoa wakati wowote.',
          'Uchanganuzi. Google Analytics, inayoweka vidakuzi, inatuambia kurasa zipi zina manufaa: kurasa zilizotazamwa, eneo la makadirio na kifaa. Unaweza kuizima wakati wowote kwa Kataa kwenye kisanduku cha vidakuzi au kwenye Mipangilio ya vidakuzi.',
          'Upangishaji. Kama tovuti yoyote, mpangishaji hupokea anwani yako ya IP ukurasa unapopakia.',
        ] },
        { h: 'Nani mwingine anashughulikia', p: 'Formspree, Resend, Telegram, Cloudflare na Zoho Mail hutusaidia kupokea na kujibu maombi. Google hutoa uchanganuzi na GitHub hupangisha tovuti. Kila mmoja ana taarifa yake ya faragha, na baadhi wako nje ya nchi yako, ikiwemo Marekani.' },
        { h: 'Haki zako', p: 'Unaweza kutuomba tukuonyeshe, tusahihishe au tufute tulichonacho kukuhusu, na unaweza kuondoa idhini yako wakati wowote. Andika kwa {email}. Unaweza pia kulalamika kwa mamlaka ya ulinzi wa data ya nchi yako.' },
      ],
    },
    terms: {
      title: 'Masharti ya huduma, muhtasari | Isogun Labs',
      description: 'Muhtasari kwa Kiswahili wa masharti ya kufanya kazi na Isogun Labs: mpango ulioandikwa, malipo, mabadiliko, nani anamiliki kazi iliyokamilika na jinsi tunavyoshughulikia matatizo.',
      crumb: 'Masharti ya huduma',
      h1: 'Masharti ya huduma',
      lead: 'Toleo rahisi la jinsi tunavyofanya kazi pamoja. Mpango ulioandikwa wa mradi wako daima unatangulia.',
      sections: [
        { h: 'Kuhusu masharti haya', p: 'Masharti haya yanatumika wakati Isogun Labs, yenye makao Ibadan, Jimbo la Oyo, Nigeria, inapokujengea tovuti, programu ya wavuti au programu nyingine. Kila mradi pia una mpango ulioandikwa na bei. Kama mpango na masharti haya vinatofautiana, mpango unashinda.' },
        { h: 'Mpango ulioandikwa', p: 'Kabla ya kazi kuanza, tunakupa mpango ulioandikwa unaoorodhesha kurasa na vipengele, ratiba, bei na kisichojumuishwa. Kazi iliyo nje ya mpango hupewa bei kabla hatujaifanya.' },
        { h: 'Malipo', p: 'Kiasi na tarehe za kulipa zimeelezwa kwenye mpango wako ulioandikwa. Gharama zinazolipwa kwa watoa huduma wengine, kama jina la kikoa au upangishaji, zimeorodheshwa kwenye mpango na si sehemu ya ada yetu.' },
        { h: 'Mabadiliko', p: 'Unaona onyesho la awali linalofanya kazi mapema na unaweza kuomba mabadiliko. Mpango unasema ni raundi ngapi za mabadiliko zimejumuishwa. Mabadiliko zaidi hupewa bei tofauti.' },
        { h: 'Tunachohitaji kutoka kwako', p: 'Maandishi, picha, nenosiri na maamuzi vinafika kwa wakati na kutoka kwa mtu mmoja mwenye neno la mwisho. Vikichelewa, ratiba inasogea kwa muda uleule.' },
        { h: 'Nani anamiliki kazi iliyokamilika', p: 'Mradi ukishalipwa kikamilifu, unamiliki tovuti iliyokamilika na msimbo tuliouandika kwa ajili yake. Kikoa chako kinabaki kimesajiliwa kwa jina lako. Zana, fonti, picha na leseni za wengine zinabaki na masharti yao wenyewe. Tunaweza kuonyesha kazi iliyokamilika kwenye jalada letu, isipokuwa ukituomba vinginevyo.' },
        { h: 'Baada ya uzinduzi', p: 'Tunarekebisha makosa ya kazi yetu wenyewe kwa kipindi kilichotajwa kwenye mpango wako. Masasisho na msaada unaoendelea unapatikana kupitia mpango wa matunzo wa hiari.' },
        { h: 'Kitu kikienda vibaya', p: 'Hatuwajibiki kwa kuharibika au mabadiliko kwa watoa huduma wengine, kama upangishaji, malipo au barua pepe. Hakuna kitu katika masharti haya kinachopunguza haki ulizonazo kisheria. Kama haujaridhika, tuambie kwanza kwa {email} nasi tutafanya kazi nawe kurekebisha.' },
        { h: 'Sheria inayotumika', p: 'Masharti haya yanatawaliwa na sheria za Jamhuri ya Shirikisho ya Nigeria, isipokuwa mpango wako ulioandikwa useme vinginevyo.' },
      ],
    },
  },
};
