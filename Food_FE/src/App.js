import "./App.css";
import { CartProvider } from "./Context/CartContext";
import { AuthProvider } from "./Context/AuthContext";
import { FavoritesProvider } from "./Components/Favorites/FavoritesContext";
import Routes from "./routes/routes";

function App() {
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