
'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import Host from './Host';

type Player = {
  id: string;
  room_code: string;
  nickname: string;
  score: number;
  buzzed_at: string | null;
};

type Room = {
  code: string;
  status: string;
  question: string;
  answer: string;
  question_no: number;
  host_token: string;
};

type HostMood = 'idle' | 'happy' | 'tease' | 'shock';

type Question = {
  question: string;
  answer: string;
  category: string;
};

const demoQuestions: Question[] = [
  // ЛОГИКА И ПОДВОХИ — 1–25
  { question: 'Что тяжелее: килограмм железа или килограмм пуха?', answer: 'Одинаково', category: 'Логика' },
  { question: 'Сколько месяцев в году имеют 28 дней?', answer: '12', category: 'Логика' },
  { question: 'Ты обогнал бегуна, который был на втором месте. Каким ты стал?', answer: 'Вторым', category: 'Логика' },
  { question: 'Что можно увидеть с закрытыми глазами?', answer: 'Сон', category: 'Логика' },
  { question: 'Что становится мокрым, пока сушит?', answer: 'Полотенце', category: 'Логика' },
  { question: 'Что принадлежит тебе, но другие используют чаще?', answer: 'Твоё имя', category: 'Логика' },
  { question: 'Что можно сломать, даже не прикасаясь?', answer: 'Обещание', category: 'Логика' },
  { question: 'Сколько животных Моисей взял в ковчег?', answer: 'Ни одного, ковчег был у Ноя', category: 'Логика' },
  { question: 'Что поднимается вверх, но никогда не опускается?', answer: 'Возраст', category: 'Логика' },
  { question: 'Что имеет города, но не имеет домов?', answer: 'Карта', category: 'Логика' },
  { question: 'Что путешествует по миру, оставаясь в одном углу?', answer: 'Почтовая марка', category: 'Логика' },
  { question: 'У чего есть клавиши, но нет замков?', answer: 'У пианино', category: 'Логика' },
  { question: 'У чего есть шея, но нет головы?', answer: 'У бутылки', category: 'Логика' },
  { question: 'Что заполняет комнату, но не занимает места?', answer: 'Свет', category: 'Логика' },
  { question: 'У чего есть руки, но оно не может хлопать?', answer: 'У часов', category: 'Логика' },
  { question: 'У чего один глаз, но оно не видит?', answer: 'У иголки', category: 'Логика' },
  { question: 'У чего есть зубы, но оно не кусается?', answer: 'У расчёски', category: 'Логика' },
  { question: 'Что поднимается, когда идёт дождь?', answer: 'Зонт', category: 'Логика' },
  { question: 'Что можно поймать, но нельзя бросить?', answer: 'Простуду', category: 'Логика' },
  { question: 'Что всегда перед тобой, но ты этого не видишь?', answer: 'Будущее', category: 'Логика' },
  { question: 'Что становится больше, если его перевернуть вверх ногами: 6 или 9?', answer: '6 превращается в 9', category: 'Логика' },
  { question: 'Сколько раз можно вычесть 10 из 100?', answer: 'Один раз', category: 'Логика' },
  { question: 'Что можно держать в правой руке, но нельзя в левой?', answer: 'Левый локоть', category: 'Логика' },
  { question: 'Что исчезает, когда произносишь его название?', answer: 'Тишина', category: 'Логика' },
  { question: 'Что имеет начало, но не имеет конца?', answer: 'Луч', category: 'Логика' },

  // ЗАГАДКИ И ПОДВОХИ — 26–45
  { question: 'У отца три сына. У каждого сына есть сестра. Сколько всего детей?', answer: 'Четверо', category: 'Подвохи' },
  { question: 'Два отца и два сына съели три яблока. Каждому досталось по одному. Как так?', answer: 'Их было трое: дед, отец и сын', category: 'Подвохи' },
  { question: 'На столе лежали три яблока. Ты взял два. Сколько яблок у тебя?', answer: 'Два', category: 'Подвохи' },
  { question: 'Электричка едет на север, ветер дует на юг. Куда идёт дым?', answer: 'У электрички нет дыма', category: 'Подвохи' },
  { question: 'Петух снёс яйцо на крыше. В какую сторону оно покатится?', answer: 'Петухи не несут яйца', category: 'Подвохи' },
  { question: 'Самолёт потерпел крушение на границе двух стран. Где хоронить выживших?', answer: 'Выживших не хоронят', category: 'Подвохи' },
  { question: 'В комнате горело пять свечей. Две потушили. Сколько свечей осталось?', answer: 'Пять', category: 'Подвохи' },
  { question: 'Что можно приготовить, но нельзя съесть?', answer: 'Уроки', category: 'Подвохи' },
  { question: 'Какой рукой лучше размешивать чай?', answer: 'Ложкой', category: 'Подвохи' },
  { question: 'Что идёт из города в город, но остаётся на месте?', answer: 'Дорога', category: 'Подвохи' },
  { question: 'В каком слове сорок букв?', answer: 'Сорок', category: 'Подвохи' },
  { question: 'Что находится между городом и деревней?', answer: 'Буква «и»', category: 'Подвохи' },
  { question: 'Что нельзя съесть на завтрак?', answer: 'Обед и ужин', category: 'Подвохи' },
  { question: 'Если у тебя одна спичка и ты вошёл в тёмную комнату с лампой и свечой, что зажжёшь первым?', answer: 'Спичку', category: 'Подвохи' },
  { question: 'Как далеко можно зайти в лес?', answer: 'До середины, дальше уже выходишь из леса', category: 'Подвохи' },
  { question: 'Что всегда заканчивается, но никогда не начинается?', answer: 'То, что уже закончилось', category: 'Подвохи' },
  { question: 'У семи братьев по одной сестре. Сколько всего детей?', answer: 'Восемь', category: 'Подвохи' },
  { question: 'Что можно увидеть один раз в минуте, два раза в моменте и ни разу в тысяче лет?', answer: 'Букву «м»', category: 'Подвохи' },
  { question: 'Какое колесо автомобиля не вращается во время движения?', answer: 'Запасное', category: 'Подвохи' },
  { question: 'Что можно открыть, не имея ключа?', answer: 'Глаза', category: 'Подвохи' },

  // ЭРУДИЦИЯ — 46–70
  { question: 'Какая столица Австралии?', answer: 'Канберра', category: 'Эрудиция' },
  { question: 'Какая столица Японии?', answer: 'Токио', category: 'Эрудиция' },
  { question: 'Какой самый большой материк?', answer: 'Евразия', category: 'Эрудиция' },
  { question: 'Какой самый большой океан?', answer: 'Тихий', category: 'Эрудиция' },
  { question: 'Как называется самая высокая гора Земли?', answer: 'Эверест', category: 'Эрудиция' },
  { question: 'Сколько планет в Солнечной системе?', answer: '8', category: 'Эрудиция' },
  { question: 'Как называется спутник Земли?', answer: 'Луна', category: 'Эрудиция' },
  { question: 'Какой язык имеет больше всего носителей как родной?', answer: 'Китайский (мандарин)', category: 'Эрудиция' },
  { question: 'В какой стране находится Пизанская башня?', answer: 'Италия', category: 'Эрудиция' },
  { question: 'Какой город называют городом любви?', answer: 'Париж', category: 'Эрудиция' },
  { question: 'Как называется самая большая жаркая пустыня?', answer: 'Сахара', category: 'Эрудиция' },
  { question: 'Какой океан омывает восточное побережье Африки?', answer: 'Индийский', category: 'Эрудиция' },
  { question: 'Как называется валюта Великобритании?', answer: 'Фунт стерлингов', category: 'Эрудиция' },
  { question: 'В какой стране появились Олимпийские игры?', answer: 'В Древней Греции', category: 'Эрудиция' },
  { question: 'Как называется наука о землетрясениях?', answer: 'Сейсмология', category: 'Эрудиция' },
  { question: 'Как называется прибор для измерения температуры?', answer: 'Термометр', category: 'Эрудиция' },
  { question: 'Какой металл обозначается символом Au?', answer: 'Золото', category: 'Эрудиция' },
  { question: 'Как называется столица Франции?', answer: 'Париж', category: 'Эрудиция' },
  { question: 'Какой город является столицей Италии?', answer: 'Рим', category: 'Эрудиция' },
  { question: 'Сколько континентов обычно выделяют в школьной модели с Европой и Азией отдельно?', answer: '6 частей света или 7 континентов в другой модели', category: 'Эрудиция' },
  { question: 'Как называется самая длинная река Африки?', answer: 'Нил', category: 'Эрудиция' },
  { question: 'В какой стране находится город Барселона?', answer: 'Испания', category: 'Эрудиция' },
  { question: 'Как называется столица Южной Кореи?', answer: 'Сеул', category: 'Эрудиция' },
  { question: 'Как называется самая маленькая независимая страна мира?', answer: 'Ватикан', category: 'Эрудиция' },
  { question: 'Какой материк не имеет постоянного коренного населения?', answer: 'Антарктида', category: 'Эрудиция' },

  // НАУКА И НЕОБЫЧНЫЕ ФАКТЫ — 71–90
  { question: 'Какой газ необходим человеку для дыхания?', answer: 'Кислород', category: 'Наука' },
  { question: 'Какова химическая формула воды?', answer: 'H2O', category: 'Наука' },
  { question: 'Сколько камер в сердце человека?', answer: '4', category: 'Наука' },
  { question: 'Какой орган является самым большим у человека?', answer: 'Кожа', category: 'Наука' },
  { question: 'Сколько костей обычно у взрослого человека?', answer: '206', category: 'Наука' },
  { question: 'Как называется ближайшая к Солнцу планета?', answer: 'Меркурий', category: 'Наука' },
  { question: 'Какая планета известна своими кольцами?', answer: 'Сатурн', category: 'Наука' },
  { question: 'Какая планета самая горячая в Солнечной системе?', answer: 'Венера', category: 'Наука' },
  { question: 'Какой газ составляет большую часть атмосферы Земли?', answer: 'Азот', category: 'Наука' },
  { question: 'Может ли звук распространяться в вакууме?', answer: 'Нет', category: 'Наука' },
  { question: 'Какой витамин организм вырабатывает под воздействием солнечного света?', answer: 'Витамин D', category: 'Наука' },
  { question: 'Сколько ног у паука?', answer: '8', category: 'Наука' },
  { question: 'Сколько сердец у осьминога?', answer: '3', category: 'Наука' },
  { question: 'Какое млекопитающее самое крупное на Земле?', answer: 'Синий кит', category: 'Наука' },
  { question: 'Как называется процесс превращения воды в пар?', answer: 'Испарение', category: 'Наука' },
  { question: 'При какой температуре кипит вода на уровне моря?', answer: '100 градусов Цельсия', category: 'Наука' },
  { question: 'Какой цвет получится при смешивании синего и жёлтого?', answer: 'Зелёный', category: 'Наука' },
  { question: 'Как называется центр атома?', answer: 'Ядро', category: 'Наука' },
  { question: 'Какая часть растения обычно поглощает воду из почвы?', answer: 'Корни', category: 'Наука' },
  { question: 'Как называется красная планета?', answer: 'Марс', category: 'Наука' },

  // КАЗАХСТАН — 91–105
  { question: 'Как называется столица Казахстана?', answer: 'Астана', category: 'Казахстан' },
  { question: 'Как называется национальная валюта Казахстана?', answer: 'Тенге', category: 'Казахстан' },
  { question: 'В каком году Казахстан получил независимость?', answer: '1991', category: 'Казахстан' },
  { question: 'Какой государственный язык Казахстана?', answer: 'Казахский', category: 'Казахстан' },
  { question: 'Какой музыкальный инструмент считается одним из символов казахской культуры?', answer: 'Домбра', category: 'Казахстан' },
  { question: 'Какой город был столицей Казахстана до Астаны?', answer: 'Алматы', category: 'Казахстан' },
  { question: 'Как называется космодром в Казахстане?', answer: 'Байконур', category: 'Казахстан' },
  { question: 'Какой город принимал EXPO в 2017 году?', answer: 'Астана', category: 'Казахстан' },
  { question: 'Как называется крупнейший внутренний водоём Казахстана?', answer: 'Каспийское море', category: 'Казахстан' },
  { question: 'Как называется известный каньон в Алматинской области?', answer: 'Чарынский каньон', category: 'Казахстан' },
  { question: 'Как называется традиционное казахское блюдо из мяса и теста?', answer: 'Бешбармак', category: 'Казахстан' },
  { question: 'Как называется высокогорное озеро возле Алматы, известное своим бирюзовым цветом?', answer: 'Большое Алматинское озеро', category: 'Казахстан' },
  { question: 'Как называется знаменитый горный каток в Алматы?', answer: 'Медеу', category: 'Казахстан' },
  { question: 'Как называется древний город на юге Казахстана, связанный с мавзолеем Ходжи Ахмеда Ясави?', answer: 'Туркестан', category: 'Казахстан' },
  { question: 'Как называется море, часть которого находится на территории Казахстана и Узбекистана?', answer: 'Аральское море', category: 'Казахстан' },

  // КИНО, МУЗЫКА И ИГРЫ — 106–125
  { question: 'Как зовут главного героя фильма «Матрица»?', answer: 'Нео', category: 'Поп-культура' },
  { question: 'Как называется школа волшебства Гарри Поттера?', answer: 'Хогвартс', category: 'Поп-культура' },
  { question: 'Как зовут брата Марио из видеоигр Nintendo?', answer: 'Луиджи', category: 'Поп-культура' },
  { question: 'В каком городе живёт Бэтмен?', answer: 'Готэм', category: 'Поп-культура' },
  { question: 'Как зовут львёнка из мультфильма «Король Лев»?', answer: 'Симба', category: 'Поп-культура' },
  { question: 'Как зовут зелёного огра из известного мультфильма?', answer: 'Шрек', category: 'Поп-культура' },
  { question: 'Как зовут ковбоя из мультфильма «История игрушек»?', answer: 'Вуди', category: 'Поп-культура' },
  { question: 'Как зовут сестру Эльзы в мультфильме «Холодное сердце»?', answer: 'Анна', category: 'Поп-культура' },
  { question: 'Как называется город, где живёт Губка Боб?', answer: 'Бикини Боттом', category: 'Поп-культура' },
  { question: 'Как зовут друга Шрека — осла?', answer: 'Осёл', category: 'Поп-культура' },
  { question: 'Как зовут волшебника с белой бородой из «Властелина колец»?', answer: 'Гэндальф', category: 'Поп-культура' },
  { question: 'Как зовут хоббита, который нёс Кольцо в Мордор?', answer: 'Фродо', category: 'Поп-культура' },
  { question: 'Как называется кофейня из сериала «Друзья»?', answer: 'Central Perk', category: 'Поп-культура' },
  { question: 'Как зовут железного супергероя Marvel?', answer: 'Железный человек', category: 'Поп-культура' },
  { question: 'Как зовут бога грома из Marvel?', answer: 'Тор', category: 'Поп-культура' },
  { question: 'Как называется игра, где нужно строить из блоков и выживать?', answer: 'Minecraft', category: 'Поп-культура' },
  { question: 'Как называется жуткий зелёный монстр в Minecraft, который взрывается?', answer: 'Крипер', category: 'Поп-культура' },
  { question: 'Как зовут детектива, живущего на Бейкер-стрит?', answer: 'Шерлок Холмс', category: 'Поп-культура' },
  { question: 'Как зовут главную героиню сериала «Уэнсдэй»?', answer: 'Уэнсдэй Аддамс', category: 'Поп-культура' },
  { question: 'Кто режиссёр фильма «Титаник» 1997 года?', answer: 'Джеймс Кэмерон', category: 'Поп-культура' },

  // МАТЕМАТИКА И ЗАДАЧКИ — 126–150
  { question: 'Сколько будет 7 × 8?', answer: '56', category: 'Математика' },
  { question: 'Сколько будет 12 × 12?', answer: '144', category: 'Математика' },
  { question: 'Сколько будет 100 разделить на 4?', answer: '25', category: 'Математика' },
  { question: 'Сколько будет 15% от 200?', answer: '30', category: 'Математика' },
  { question: 'Какой квадратный корень из 81?', answer: '9', category: 'Математика' },
  { question: 'Сколько градусов в прямом угле?', answer: '90', category: 'Математика' },
  { question: 'Сколько градусов в полном круге?', answer: '360', category: 'Математика' },
  { question: 'Сколько будет 999 + 1?', answer: '1000', category: 'Математика' },
  { question: 'Какое число получится, если умножить любое число на ноль?', answer: '0', category: 'Математика' },
  { question: 'Сколько будет половина от половины числа 100?', answer: '25', category: 'Математика' },
  { question: 'У тебя 10 конфет. Ты отдал половину другу, а потом ещё одну. Сколько осталось?', answer: '4', category: 'Математика' },
  { question: 'Сколько минут в трёх часах?', answer: '180', category: 'Математика' },
  { question: 'Сколько секунд в одной минуте?', answer: '60', category: 'Математика' },
  { question: 'Какое число является единственным чётным простым числом?', answer: '2', category: 'Математика' },
  { question: 'Сколько будет 5 в квадрате?', answer: '25', category: 'Математика' },
  { question: 'Сколько будет 3 в кубе?', answer: '27', category: 'Математика' },
  { question: 'Если один товар стоит 800 тенге, сколько стоят три?', answer: '2400 тенге', category: 'Математика' },
  { question: 'Сколько нулей в одном миллионе?', answer: '6', category: 'Математика' },
  { question: 'Как называется число, которое делится только на себя и на единицу?', answer: 'Простое число', category: 'Математика' },
  { question: 'Сколько будет 144 разделить на 12?', answer: '12', category: 'Математика' },
  { question: 'Если сегодня понедельник, какой день будет через 10 дней?', answer: 'Четверг', category: 'Математика' },
  { question: 'В семье пять дочерей, у каждой есть один брат. Сколько детей?', answer: 'Шесть', category: 'Математика' },
  { question: 'Сколько будет 2 + 2 × 2?', answer: '6', category: 'Математика' },
  { question: 'Какое число идёт после 0, если считать натуральные числа с нуля?', answer: '1', category: 'Математика' },
  { question: 'Сколько углов у пятиугольника?', answer: '5', category: 'Математика' }
];

function shuffleIndices(length: number): number[] {
  const result = Array.from({ length }, (_, index) => index);

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

const makeCode = () =>
  Math.random().toString(36).slice(2, 6).toUpperCase();

export default function Home() {
  const [mode, setMode] = useState<'home' | 'host' | 'player'>('home');
  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [nickname, setNickname] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [buzzBusy, setBuzzBusy] = useState(false);

  const [questionOrder, setQuestionOrder] = useState<number[]>(
    () => shuffleIndices(demoQuestions.length)
  );
  const [questionCursor, setQuestionCursor] = useState(0);

  const [hostMessage, setHostMessage] = useState(
    'Ну что, гении? Готовы показать, на что способны?'
  );
  const [hostMood, setHostMood] = useState<HostMood>('idle');
  const [hostSpeaking, setHostSpeaking] = useState(false);

  const configured = !!supabase;

  const sortedPlayers = useMemo(
    () =>
      [...players].sort(
        (a, b) =>
          b.score - a.score ||
          (a.buzzed_at ?? '').localeCompare(b.buzzed_at ?? '')
      ),
    [players]
  );

  // Вход по QR-коду
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('room');

    if (code) {
      setRoomCode(code.toUpperCase());
      setMode('player');
    }
  }, []);

  // Голос ведущего
  function speak(text: string, mood: HostMood = 'idle') {
    setHostMessage(text);
    setHostMood(mood);

    if (!('speechSynthesis' in window)) {
      setMessage('Браузер не поддерживает озвучку.');
      return;
    }

    window.speechSynthesis.cancel();

    const voice = new SpeechSynthesisUtterance(text);
    voice.lang = 'ru-RU';
    voice.rate = 0.95;
    voice.pitch = mood === 'happy' ? 1.08 : 0.95;
    voice.volume = 1;

    voice.onstart = () => setHostSpeaking(true);
    voice.onend = () => setHostSpeaking(false);
    voice.onerror = () => setHostSpeaking(false);

    window.speechSynthesis.speak(voice);
  }

  async function loadRoom(code: string) {
    if (!supabase) return;

    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('code', code)
      .maybeSingle();

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data) setRoom(data as Room);
  }

  async function loadPlayers(code: string) {
    if (!supabase) return;

    const { data, error } = await supabase
      .from('players')
      .select('*')
      .eq('room_code', code)
      .order('score', { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data) setPlayers(data as Player[]);
  }

  // Обновление комнаты и игроков в реальном времени
  useEffect(() => {
    if (!room?.code || !supabase) return;

    const code = room.code;

    const channel = supabase
      .channel(`room-${code}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'players',
          filter: `room_code=eq.${code}`
        },
        () => loadPlayers(code)
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'rooms',
          filter: `code=eq.${code}`
        },
        () => loadRoom(code)
      )
      .subscribe();

    loadPlayers(code);

    return () => {
      if (supabase) supabase.removeChannel(channel);
    };
  }, [room?.code]);

  async function createRoom() {
    if (!supabase) {
      setMessage('Сначала подключим Supabase.');
      return;
    }

    setBusy(true);
    setMessage('');

    const code = makeCode();
    const token = crypto.randomUUID();

    const { data, error } = await supabase
      .from('rooms')
      .insert({
        code,
        status: 'lobby',
        question: '',
        answer: '',
        question_no: -1,
        host_token: token
      })
      .select()
      .single();

    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setPlayers([]);
    setQuestionOrder(shuffleIndices(demoQuestions.length));
    setQuestionCursor(0);
    setRoom(data as Room);
    setMode('host');

    speak(
      'Добро пожаловать на BRYAK PARTY! Собирайте команду, сегодня кому-то придётся краснеть!',
      'happy'
    );
  }

  async function joinRoom() {
    if (!supabase) {
      setMessage('Сначала подключим Supabase.');
      return;
    }

    if (!nickname.trim() || !roomCode.trim()) {
      setMessage('Введи имя и код комнаты.');
      return;
    }

    setBusy(true);
    setMessage('');

    const code = roomCode.trim().toUpperCase();

    const { data: found, error: roomError } = await supabase
      .from('rooms')
      .select('*')
      .eq('code', code)
      .maybeSingle();

    if (roomError || !found) {
      setBusy(false);
      setMessage('Комната не найдена. Проверь код.');
      return;
    }

    const { data, error } = await supabase
      .from('players')
      .insert({
        room_code: code,
        nickname: nickname.trim(),
        score: 0,
        buzzed_at: null
      })
      .select()
      .single();

    setBusy(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    setRoom(found as Room);
    setPlayerId(data.id);
    setMode('player');

    window.history.replaceState({}, '', '/');
  }

  async function startQuestion() {
    if (!supabase || !room || busy) return;

    setBusy(true);
    setMessage('');

    let order = questionOrder;
    let cursor = questionCursor;

    // Все 150 вопросов использованы — перемешиваем банк заново
    if (cursor >= demoQuestions.length) {
      order = shuffleIndices(demoQuestions.length);
      cursor = 0;
      setQuestionOrder(order);
      setQuestionCursor(0);
    }

    const q = demoQuestions[order[cursor]];

    const { error } = await supabase
      .from('rooms')
      .update({
        status: 'question',
        question: q.question,
        answer: q.answer,
        question_no: room.question_no + 1
      })
      .eq('code', room.code);

    if (error) {
      setMessage(error.message);
      setBusy(false);
      return;
    }

    const { error: resetError } = await supabase
      .from('players')
      .update({ buzzed_at: null })
      .eq('room_code', room.code);

    if (resetError) setMessage(resetError.message);

    setQuestionCursor(cursor + 1);
    setBusy(false);

    speak(
      `Внимание, народ! Вопрос номер ${room.question_no + 2}! ${q.question} Ну-ка, посмотрим, у кого сегодня голова работает!`,
      'happy'
    );
  }

  async function buzz() {
    if (!supabase || !room || !playerId || buzzBusy) return;
    if (room.status !== 'question') return;

    setBuzzBusy(true);
    setMessage('');

    const { data: first, error: checkError } = await supabase
      .from('players')
      .select('id')
      .eq('room_code', room.code)
      .not('buzzed_at', 'is', null)
      .order('buzzed_at', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (checkError) {
      setMessage(checkError.message);
      setBuzzBusy(false);
      return;
    }

    if (first) {
      setMessage('Кто-то уже успел нажать первым!');
      setBuzzBusy(false);
      return;
    }

    const { data, error } = await supabase
      .from('players')
      .update({ buzzed_at: new Date().toISOString() })
      .eq('id', playerId)
      .is('buzzed_at', null)
      .select()
      .maybeSingle();

    if (error) {
      setMessage(error.message);
    } else if (!data) {
      setMessage('Кто-то уже нажал первым!');
    } else {
      setMessage('Есть! Ждём ведущего.');
    }

    setBuzzBusy(false);
  }

  async function award(player: Player, points: number) {
    if (!supabase) return;

    const { error } = await supabase
      .from('players')
      .update({
        score: player.score + points,
        buzzed_at: null
      })
      .eq('id', player.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      `${player.nickname}: ${points > 0 ? '+1 балл' : 'без балла'}`
    );

    if (points > 0) {
      speak(
        `Красавчик, ${player.nickname}! Вот это реакция! Плюс один балл! Остальные, вы там уснули?`,
        'happy'
      );
    } else {
      speak(
        `Ой-ой-ой, ${player.nickname}! Уверенности было на миллион, а ответ оказался мимо!`,
        'tease'
      );
    }

    await loadPlayers(player.room_code);
  }

  return (
    <main className="shell">
      <header className="top">
        <div className="brand">
          <span className="logo">Б!</span>
          <span>BRYAK <b>PARTY</b></span>
        </div>
        <span className="pill">150 ВОПРОСОВ · PARTY MODE</span>
      </header>

      {mode === 'home' && (
        <section className="hero">
          <Host
            message={hostMessage}
            mood={hostMood}
            speaking={hostSpeaking}
          />

          <div className="eyebrow">ВЕЧЕРИНКА НАЧИНАЕТСЯ ЗДЕСЬ</div>
          <h1>Кто тут<br /><em>самый умный?</em></h1>
          <p>
            Один экран для всех. Телефоны вместо пультов.
            Победитель — один, оправдания — у остальных.
          </p>

          <div className="actions">
            <button className="primary" disabled={busy} onClick={createRoom}>
              {busy ? 'Создаём...' : '＋ Создать комнату'}
            </button>
            <button className="secondary" onClick={() => setMode('player')}>
              Войти в игру →
            </button>
          </div>

          <div className="hint">
            Ведущий открывает игру на телевизоре, остальные заходят со смартфонов.
          </div>
        </section>
      )}

      {mode === 'player' && !room && (
        <section className="panel narrow">
          <button className="back" onClick={() => setMode('home')}>
            ← Назад
          </button>

          <div className="eyebrow">ПОДКЛЮЧЕНИЕ ИГРОКА</div>
          <h2>Залетай в игру</h2>

          <label>Твой никнейм</label>
          <input
            value={nickname}
            onChange={e => setNickname(e.target.value)}
            placeholder="Например, Шеф-повар"
            maxLength={20}
          />

          <label>Код комнаты</label>
          <input
            value={roomCode}
            onChange={e => setRoomCode(e.target.value.toUpperCase())}
            placeholder="Например, A7KQ"
            maxLength={4}
          />

          <button className="primary full" disabled={busy} onClick={joinRoom}>
            {busy ? 'Подключаемся...' : 'Подключиться'}
          </button>
        </section>
      )}

      {room && mode === 'host' && (
        <section className="game">
          <Host
            message={hostMessage}
            mood={hostMood}
            speaking={hostSpeaking}
          />

          <div className="gamebar">
            <span>КОМНАТА <b>{room.code}</b></span>
            <span>{players.length} ИГРОКОВ</span>
          </div>

          <div className="questionbox">
            <div className="eyebrow">
              {room.status === 'lobby'
                ? 'ЖДЁМ ИГРОКОВ'
                : `ВОПРОС ${room.question_no + 1}`}
            </div>

            <h2>
              {room.status === 'lobby'
                ? 'Собираем команду!'
                : room.question}
            </h2>

            {room.status === 'lobby' && (
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(
                  window.location.origin + '/?room=' + room.code
                )}`}
                alt="QR-код комнаты"
                width="220"
                height="220"
              />
            )}

            <p>
              {room.status === 'lobby'
                ? 'Пусть друзья отсканируют QR-код или введут код комнаты.'
                : 'Кто первым знает ответ — жми кнопку на телефоне!'}
            </p>

            <button
              className="secondary"
              onClick={() =>
                speak(
                  room.status === 'lobby'
                    ? 'Народ, подключаемся! Не стесняемся, мозги сегодня пригодятся!'
                    : room.question,
                  'happy'
                )
              }
            >
              🔊 Повторить речь ведущего
            </button>

            <button className="primary" disabled={busy} onClick={startQuestion}>
              {busy
                ? 'Подожди...'
                : room.status === 'lobby'
                  ? 'Начать игру →'
                  : 'Следующий вопрос →'}
            </button>

            <div className="hint">
              В банке {demoQuestions.length} вопросов. Использовано: {questionCursor} из {demoQuestions.length}.
            </div>
          </div>

          <div className="scoreboard">
            <h3>ТАБЛИЦА ЛИДЕРОВ</h3>

            {sortedPlayers.length ? (
              sortedPlayers.map((p, i) => (
                <div className="scoreline" key={p.id}>
                  <span>
                    <b className="rank">{i + 1}</b>
                    {p.nickname}
                  </span>
                  <b>{p.score}</b>
                </div>
              ))
            ) : (
              <div className="empty">
                Пока никого. Неужели ты один пришёл? 😅
              </div>
            )}
          </div>

          {room.status === 'question' && (
            <div className="answerbox">
              <div className="eyebrow">ПЕРВЫМ НАЖАЛИ</div>

              {sortedPlayers
                .filter(p => p.buzzed_at)
                .map(p => (
                  <div className="scoreline" key={p.id}>
                    <span>{p.nickname}</span>
                    <span className="award">
                      <button onClick={() => award(p, 1)}>Верно +1</button>
                      <button
                        className="secondary small"
                        onClick={() => award(p, 0)}
                      >
                        Мимо
                      </button>
                    </span>
                  </div>
                ))}
            </div>
          )}
        </section>
      )}

      {room && mode === 'player' && (
        <section className="panel playerpanel">
          <div className="eyebrow">КОМНАТА {room.code}</div>
          <h2>Ты в игре, {nickname}!</h2>

          {room.status === 'question' ? (
            <>
              <div className="playerquestion">{room.question}</div>
              <button
                className="buzz"
                disabled={buzzBusy}
                onClick={buzz}
              >
                {buzzBusy ? '...' : 'ЖМАК!'}
              </button>
            </>
          ) : (
            <div className="waiting">
              Ждём вопрос от ведущего…<span>👀</span>
            </div>
          )}

          <div className="myrank">
            Твой счёт: {players.find(p => p.id === playerId)?.score ?? 0}
          </div>
        </section>
      )}

      {message && <div className="toast">{message}</div>}

      {!configured && mode === 'home' && (
        <section className="setup">
          <h3>Чтобы оживить игру, подключим бесплатную базу</h3>
          <p>
            Нужен один бесплатный проект Supabase. Это займёт несколько минут.
            Инструкция и SQL уже подготовлены в архиве проекта.
          </p>
        </section>
      )}

      <footer>
        BRYAK PARTY <span>·</span> Сделано для шумных компаний
      </footer>
    </main>
  );
}
