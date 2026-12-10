import profileMeta from "../../components/user/profile/profileMeta";

export default function Profile() {
  return (
    <section>
      <h1>{profileMeta.title}</h1>
      <p>{profileMeta.description}</p>
    </section>
  );
}
