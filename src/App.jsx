import { useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { ActionProvider, useActions } from "./actions.jsx";
import Header from "./components/Header.jsx";
import Intro from "./components/Intro.jsx";
import Footer from "./components/Footer.jsx";
import FloatingMotifs from "./components/FloatingMotifs.jsx";
import Dialog from "./components/Dialog.jsx";
import NewsPopup from "./components/NewsPopup.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Sections from "./pages/Sections.jsx";
import Awards from "./pages/Awards.jsx";
import Events from "./pages/Events.jsx";
import Publications from "./pages/Publications.jsx";
import Gallery from "./pages/Gallery.jsx";
import Centres from "./pages/Centres.jsx";
import Notices from "./pages/Notices.jsx";
import Contact from "./pages/Contact.jsx";
import { useI18n } from "./i18n.jsx";
import styles from "./App.module.css";

function HashScroll() {
  const { hash, pathname } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const el = document.getElementById(decodeURIComponent(hash.slice(1)));
    el?.scrollIntoView({ block: "start" });
  }, [hash, pathname]);
  return null;
}

function Shell() {
  const actions = useActions();
  const { t } = useI18n();
  return (
    <div className={styles.shell}>
      <FloatingMotifs />
      <Intro />
      <Header />
      <HashScroll />
      <main id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/sections" element={<Sections />} />
          <Route path="/awards" element={<Awards />} />
          <Route path="/events" element={<Events />} />
          <Route path="/publications" element={<Publications />} />
          <Route path="/gallery" element={<Gallery />} />
          <Route path="/centres" element={<Centres />} />
          <Route path="/notices" element={<Notices />} />
          <Route path="/contact" element={<Contact />} />
        </Routes>
      </main>
      <Footer />
      <Dialog />
      <NewsPopup />
      {actions.notice ? (
        <div className={styles.toast} role="status">
          <p>{actions.notice}</p>
          <button type="button" onClick={actions.dismiss}>{t("common.done")}</button>
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <ActionProvider>
      <Shell />
    </ActionProvider>
  );
}
