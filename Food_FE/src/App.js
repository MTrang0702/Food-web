import "./App.css";
import { CartProvider } from "./Context/CartContext";
import { AuthProvider } from "./Context/AuthContext";
import { FavoritesProvider } from "./Components/Favorites/FavoritesContext";
import Routes from "./routes/routes";
import useIdleTimeout from "./hooks/useIdleTimeout";

function App() {
  useIdleTimeout(); // tự đăng xuất sau 1 giờ không hoạt động

  return (
    <div className="App">
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
            <Routes />
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </div>
  );
}

export default App;