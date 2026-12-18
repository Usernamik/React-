import { Link } from 'react-router-dom';

export default function NotFoundScreen() {
  return (
    <section className="screen not-found">
      <p className="eyebrow">404</p>
      <h1 className="screen__title">Ця сторінка загубилась уві сні</h1>
      <p className="screen__note">
        Можливо, посилання застаріле або в адресі є помилка. Повернімося до щоденника.
      </p>
      <Link className="btn btn--accent" to="/">
        На головний екран
      </Link>
    </section>
  );
}
