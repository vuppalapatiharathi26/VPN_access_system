export default function LogoutButton() {
  return (
    <button
      onClick={() => {
        localStorage.clear();
        window.location.reload();
      }}
    >
      Logout
    </button>
  );
}
