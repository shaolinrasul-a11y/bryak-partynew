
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

type Question = {
  question: string;
  answer: string;
  category: string;
};

const questions: Question[] = [
  { question: 'Что становится больше, если его перевернуть вверх ногами?', answer: 'Число 6 превращается в 9.', category: 'Логика' },
  { question: 'Сколько месяцев в году имеют 28 дней?', answer: 'Все 12 месяцев.', category: 'Подвох' },
  { question: 'Что можно увидеть с закрытыми глазами?', answer: 'Сон.', category: 'Загадки' },
  { question: 'У отца Марины пять дочерей: Чача, Чече, Чичи, Чочо. Как зовут пятую?', answer: 'Марина.', category: 'Подвох' },
  { question: 'Что принадлежит тебе, но другие используют это чаще?', answer: 'Твоё имя.', category: 'Загадки' },
  { question: 'На столе лежат 3 яблока. Ты взял 2. Сколько яблок у тебя?', answer: 'Два.', category: 'Подвох' },
  { question: 'Что можно сломать, даже не прикоснувшись?', answer: 'Обещание.', category: 'Логика' },
  { question: 'Какой рукой лучше размешивать чай?', answer: 'Ложкой.', category: 'Подвох' },
  { question: 'Что идёт, но никогда не двигается с места?', answer: 'Часы.', category: 'Загадки' },
  { question: 'Чем больше из неё берёшь, тем больше она становится. Что это?', answer: 'Яма.', category: 'Загадки' },
  { question: 'Что можно держать в правой руке, но нельзя в левой?', answer: 'Левую руку.', category: 'Подвох' },
  { question: 'В каком слове сорок гласных?', answer: 'Сорока.', category: 'Язык' },
  { question: 'Что всегда перед нами, но мы этого не видим?', answer: 'Будущее.', category: 'Логика' },
  { question: 'Что легче: килограмм железа или килограмм пуха?', answer: 'Одинаково, по килограмму.', category: 'Подвох' },
  { question: 'У семи братьев по одной сестре. Сколько всего детей?', answer: 'Восемь.', category: 'Логика' },
  { question: 'Что становится мокрым, пока сушит?', answer: 'Полотенце.', category: 'Загадки' },
  { question: 'Как далеко можно зайти в лес?', answer: 'До середины, дальше уже выходишь из леса.', category: 'Подвох' },
  { question: 'Что нельзя съесть на завтрак?', answer: 'Обед и ужин.', category: 'Подвох' },
  { question: 'У какого месяца есть 28 дней?', answer: 'У каждого.', category: 'Подвох' },
  { question: 'Что имеет шею, но не имеет головы?', answer: 'Бутылка.', category: 'Загадки' },

  { question: 'Сколько будет 17 умножить на 3?', answer: '51.', category: 'Математика' },
  { question: 'Половина от 80 плюс 10. Сколько?', answer: '50.', category: 'Математика' },
  { question: 'Сколько секунд в одной минуте?', answer: '60.', category: 'Общие знания' },
  { question: 'Какое число получится, если 100 разделить пополам?', answer: '50.', category: 'Математика' },
  { question: 'Сколько нулей в одном миллионе?', answer: 'Шесть.', category: 'Математика' },
  { question: 'Сколько будет 9 в квадрате?', answer: '81.', category: 'Математика' },
  { question: 'Как называется треугольник, у которого все стороны равны?', answer: 'Равносторонний.', category: 'Наука' },
  { question: 'Сколько градусов в прямом угле?', answer: '90 градусов.', category: 'Математика' },
  { question: 'Какое самое маленькое простое число?', answer: '2.', category: 'Математика' },
  { question: 'Если пять станков делают пять деталей за пять минут, сколько времени нужно ста станкам, чтобы сделать сто деталей?', answer: 'Пять минут.', category: 'Логика' },

  { question: 'Какая планета находится ближе всего к Солнцу?', answer: 'Меркурий.', category: 'Наука' },
  { question: 'Какая планета известна своими кольцами?', answer: 'Сатурн.', category: 'Наука' },
  { question: 'Как называется центр атома?', answer: 'Ядро.', category: 'Наука' },
  { question: 'Какой газ необходим человеку для дыхания?', answer: 'Кислород.', category: 'Наука' },
  { question: 'Как называется процесс превращения воды в пар?', answer: 'Испарение.', category: 'Наука' },
  { question: 'Сколько костей примерно у взрослого человека?', answer: '206.', category: 'Наука' },
  { question: 'Какой орган перекачивает кровь?', answer: 'Сердце.', category: 'Наука' },
  { question: 'Как называется самая большая планета Солнечной системы?', answer: 'Юпитер.', category: 'Наука' },
  { question: 'Какой металл при комнатной температуре является жидким?', answer: 'Ртуть.', category: 'Наука' },
  { question: 'Как называется наука о грибах?', answer: 'Микология.', category: 'Наука' },
  { question: 'Сколько хромосом у человека в норме?', answer: '46.', category: 'Наука' },
  { question: 'Какой витамин организм вырабатывает под воздействием солнечного света?', answer: 'Витамин D.', category: 'Наука' },
  { question: 'Как называется самая твёрдая природная форма углерода?', answer: 'Алмаз.', category: 'Наука' },
  { question: 'Какой океан самый большой?', answer: 'Тихий океан.', category: 'География' },
  { question: 'Как называется страх замкнутых пространств?', answer: 'Клаустрофобия.', category: 'Наука' },

  { question: 'Как раньше назывался город Алматы?', answer: 'Алма-Ата.', category: 'Казахстан' },
  { question: 'Как называется столица Казахстана?', answer: 'Астана.', category: 'Казахстан' },
  { question: 'Какой город Казахстана известен космодромом?', answer: 'Байконур.', category: 'Казахстан' },
  { question: 'Как называется национальный музыкальный инструмент Казахстана?', answer: 'Домбра.', category: 'Казахстан' },
  { question: 'Как называется традиционное жилище кочевников?', answer: 'Юрта.', category: 'Казахстан' },
  { question: 'Какой цвет преобладает на флаге Казахстана?', answer: 'Голубой.', category: 'Казахстан' },
  { question: 'Как называется традиционный казахский напиток из кобыльего молока?', answer: 'Кумыс.', category: 'Казахстан' },
  { question: 'Как называется традиционное блюдо из мяса и теста?', answer: 'Бешбармак.', category: 'Казахстан' },
  { question: 'Какое море находится на западе Казахстана?', answer: 'Каспийское море.', category: 'Казахстан' },
  { question: 'Как называется крупнейший город Казахстана?', answer: 'Алматы.', category: 'Казахстан' },
  { question: 'Как называется казахский национальный праздник весны?', answer: 'Наурыз.', category: 'Казахстан' },
  { question: 'Как называется знаменитый каньон в Алматинской области?', answer: 'Чарынский каньон.', category: 'Казахстан' },
  { question: 'Как называется гора, возвышающаяся над Алматы и известная телебашней?', answer: 'Кок-Тобе.', category: 'Казахстан' },
  { question: 'Как называется казахский орнамент в виде рогов барана?', answer: 'Қошқар мүйіз.', category: 'Казахстан' },
  { question: 'Как называется валюта Казахстана?', answer: 'Тенге.', category: 'Казахстан' },

  { question: 'Кто написал роман «Преступление и наказание»?', answer: 'Фёдор Достоевский.', category: 'Культура' },
  { question: 'Кто написал «Мастера и Маргариту»?', answer: 'Михаил Булгаков.', category: 'Культура' },
  { question: 'Как зовут детектива, жившего на Бейкер-стрит?', answer: 'Шерлок Холмс.', category: 'Кино и книги' },
  { question: 'Кто автор книги «Властелин колец»?', answer: 'Джон Рональд Руэл Толкин.', category: 'Книги' },
  { question: 'Как называется школа магии Гарри Поттера?', answer: 'Хогвартс.', category: 'Кино и книги' },
  { question: 'Как зовут главного злодея в «Звёздных войнах» с чёрным шлемом?', answer: 'Дарт Вейдер.', category: 'Кино' },
  { question: 'Как называется корабль Джека Воробья?', answer: '«Чёрная жемчужина».', category: 'Кино' },
  { question: 'Как зовут львёнка из мультфильма «Король Лев»?', answer: 'Симба.', category: 'Мультфильмы' },
  { question: 'Какой супергерой скрывается под именем Брюс Уэйн?', answer: 'Бэтмен.', category: 'Комиксы' },
  { question: 'Как зовут зелёного огра из мультфильма?', answer: 'Шрек.', category: 'Мультфильмы' },
  { question: 'В каком фильме звучит фраза «Я твой отец»?', answer: '«Звёздные войны».', category: 'Кино' },
  { question: 'Как зовут друга Гарри Поттера с рыжими волосами?', answer: 'Рон Уизли.', category: 'Кино и книги' },
  { question: 'Какой актёр сыграл Железного человека в киновселенной Marvel?', answer: 'Роберт Дауни-младший.', category: 'Кино' },
  { question: 'Как называется город, в котором живёт Бэтмен?', answer: 'Готэм.', category: 'Комиксы' },
  { question: 'Как зовут главного героя игры The Witcher?', answer: 'Геральт из Ривии.', category: 'Игры' },

  { question: 'Сколько струн у стандартной гитары?', answer: 'Шесть.', category: 'Музыка' },
  { question: 'Как называется человек, который дирижирует оркестром?', answer: 'Дирижёр.', category: 'Музыка' },
  { question: 'Сколько клавиш обычно у стандартного фортепиано?', answer: '88.', category: 'Музыка' },
  { question: 'Как называется самая высокая нота в обычной музыкальной гамме до мажор?', answer: 'До следующей октавы.', category: 'Музыка' },
  { question: 'Какой музыкальный инструмент имеет клавиши, струны и молоточки?', answer: 'Фортепиано.', category: 'Музыка' },
  { question: 'Как называется исполнение песни без музыкального сопровождения?', answer: 'А капелла.', category: 'Музыка' },
  { question: 'Как называется группа из четырёх музыкантов?', answer: 'Квартет.', category: 'Музыка' },
  { question: 'Какой композитор написал «Лунную сонату»?', answer: 'Людвиг ван Бетховен.', category: 'Музыка' },
  { question: 'Как называется скорость музыкального произведения?', answer: 'Темп.', category: 'Музыка' },
  { question: 'Как называется повторяющаяся часть песни, которую обычно все подпевают?', answer: 'Припев.', category: 'Музыка' },

  { question: 'Как называется главный персонаж игры Minecraft?', answer: 'Стив (или Алекс).', category: 'Игры' },
  { question: 'Какой цвет имеет редкий алмазный ресурс в Minecraft?', answer: 'Голубой.', category: 'Игры' },
  { question: 'Как называется королевская битва от Epic Games?', answer: 'Fortnite.', category: 'Игры' },
  { question: 'Как зовут главного героя серии GTA V?', answer: 'Там три главных героя: Майкл, Франклин и Тревор.', category: 'Игры' },
  { question: 'Как называется зомби-режим в некоторых частях Call of Duty?', answer: 'Zombies.', category: 'Игры' },
  { question: 'Как называется устройство, с помощью которого играют на PlayStation?', answer: 'Геймпад DualSense или DualShock.', category: 'Игры' },
  { question: 'Как зовут ведьмака с белыми волосами?', answer: 'Геральт.', category: 'Игры' },
  { question: 'В какой игре нужно собирать ресурсы, строить и выживать на острове?', answer: 'Например, Rust или Minecraft — зависит от описания.', category: 'Игры' },
  { question: 'Как называется самая известная карта Counter-Strike с двумя точками установки бомбы и пыльной атмосферой?', answer: 'Dust II.', category: 'Игры' },
  { question: 'Как зовут водопроводчика в красной кепке из игр Nintendo?', answer: 'Марио.', category: 'Игры' },

  { question: 'Что появилось раньше: курица или яйцо?', answer: 'С эволюционной точки зрения — яйцо.', category: 'На подумать' },
  { question: 'Если петух снёс яйцо на крыше, в какую сторону оно покатится?', answer: 'Петухи не несут яйца.', category: 'Подвох' },
  { question: 'Что можно приготовить, но нельзя съесть?', answer: 'Уроки (или домашнее задание).', category: 'Подвох' },
  { question: 'Что имеет города, но не имеет домов; леса, но не имеет деревьев?', answer: 'Карта.', category: 'Загадки' },
  { question: 'Что можно поймать, но нельзя бросить?', answer: 'Простуду.', category: 'Загадки' },
  { question: 'Какое колесо не крутится, когда машина поворачивает направо?', answer: 'Запасное колесо.', category: 'Подвох' },
  { question: 'Что находится между небом и землёй?', answer: 'Буква «и».', category: 'Подвох' },
  { question: 'Какой рукой лучше писать?', answer: 'Ручкой.', category: 'Подвох' },
  { question: 'Сколько животных Моисей взял в ковчег?', answer: 'Нисколько. Ковчег был у Ноя.', category: 'Подвох' },
  { question: 'Что будет, если бросить красный камень в синее море?', answer: 'Он намокнет.', category: 'Подвох' },
  { question: 'У тебя есть одна спичка. В тёмной комнате стоят свеча, керосиновая лампа и печь. Что зажжёшь первым?', answer: 'Спичку.', category: 'Подвох' },
  { question: 'Что всегда увеличивается и никогда не уменьшается?', answer: 'Возраст.', category: 'Логика' },
  { question: 'Что можно увидеть один раз в минуте, два раза в моменте и ни разу в тысяче лет?', answer: 'Букву «м».', category: 'Подвох' },
  { question: 'Что имеет четыре ноги, но не может ходить?', answer: 'Стол.', category: 'Загадки' },
  { question: 'Что можно открыть, но нельзя закрыть ключом?', answer: 'Разговор.', category: 'Логика' },

  { question: 'Почему рыбы не тонут?', answer: 'У них есть плавательный пузырь (у большинства костных рыб).', category: 'Наука' },
  { question: 'Как называется способность некоторых животных менять цвет?', answer: 'Мимикрия или изменение окраски.', category: 'Наука' },
  { question: 'Какое животное может спать стоя?', answer: 'Лошадь.', category: 'Животные' },
  { question: 'Какое млекопитающее умеет летать?', answer: 'Летучая мышь.', category: 'Животные' },
  { question: 'Как называется детёныш лошади?', answer: 'Жеребёнок.', category: 'Животные' },
  { question: 'Как называется самая быстрая наземная кошка?', answer: 'Гепард.', category: 'Животные' },
  { question: 'Сколько ног у паука?', answer: 'Восемь.', category: 'Животные' },
  { question: 'Какое животное имеет три сердца?', answer: 'Осьминог.', category: 'Животные' },
  { question: 'Как называется группа волков?', answer: 'Стая.', category: 'Животные' },
  { question: 'Какое животное является символом мудрости во многих культурах?', answer: 'Сова.', category: 'Животные' },

  { question: 'Как называется столица Японии?', answer: 'Токио.', category: 'География' },
  { question: 'На каком континенте находится Египет?', answer: 'В Африке.', category: 'География' },
  { question: 'Какая страна по форме напоминает сапог?', answer: 'Италия.', category: 'География' },
  { question: 'Как называется самая высокая гора мира над уровнем моря?', answer: 'Эверест.', category: 'География' },
  { question: 'Какой город называют городом любви?', answer: 'Париж.', category: 'География' },
  { question: 'В какой стране находится Тадж-Махал?', answer: 'В Индии.', category: 'География' },
  { question: 'Как называется линия, разделяющая Землю на Северное и Южное полушария?', answer: 'Экватор.', category: 'География' },
  { question: 'Какой материк самый холодный?', answer: 'Антарктида.', category: 'География' },
  { question: 'Как называется столица Турции?', answer: 'Анкара.', category: 'География' },
  { question: 'Какой пролив разделяет Европу и Африку?', answer: 'Гибралтарский пролив.', category: 'География' },

  { question: 'Что в человеке работает без остановки даже во сне?', answer: 'Сердце и другие жизненно важные системы.', category: 'Наука' },
  { question: 'Как называется жидкость, которая переносит кислород в крови?', answer: 'Кровь; кислород переносит гемоглобин в эритроцитах.', category: 'Наука' },
  { question: 'Какой орган отвечает за фильтрацию крови и образование мочи?', answer: 'Почки.', category: 'Наука' },
  { question: 'Как называется процесс, при котором растения производят питательные вещества на свету?', answer: 'Фотосинтез.', category: 'Наука' },
  { question: 'Какой газ растения поглощают при фотосинтезе?', answer: 'Углекислый газ.', category: 'Наука' },
  { question: 'Как называется наименьшая единица живого организма?', answer: 'Клетка.', category: 'Наука' },
  { question: 'Как называется сила, притягивающая предметы к Земле?', answer: 'Сила тяжести.', category: 'Наука' },
  { question: 'Какой прибор измеряет температуру?', answer: 'Термометр.', category: 'Наука' },
  { question: 'Как называется переход вещества из твёрдого состояния в жидкое?', answer: 'Плавление.', category: 'Наука' },
  { question: 'Как называется ближайшая к Земле звезда?', answer: 'Солнце.', category: 'Наука' },

  { question: 'Что нельзя купить, но можно потерять?', answer: 'Время или доверие.', category: 'На подумать' },
  { question: 'Что всегда приходит, но никогда не наступает?', answer: 'Завтра.', category: 'Загадки' },
  { question: 'У человека есть это, у дерева нет, у коровы два, а у собаки одно. Что это?', answer: 'Буква «о» в словах «человек», «дерево», «корова», «собака»? Вопрос с подвохом: правильного общего правила нет.', category: 'Подвох' },
  { question: 'Как бросить мяч так, чтобы он вернулся к тебе, не ударившись ни обо что?', answer: 'Подбросить его вертикально вверх.', category: 'Логика' },
  { question: 'Что можно наполнить, ничего туда не кладя?', answer: 'Комнату светом или воздухом.', category: 'Логика' },
  { question: 'Какое слово всегда звучит неправильно?', answer: 'Слово «неправильно».', category: 'Подвох' },
  { question: 'Что становится короче, когда к нему добавляют две буквы?', answer: 'Слово «короткий» — если добавить «ее», получится «корочее»? Это языковая ловушка; ведущий может принять «короче».', category: 'Подвох' },
  { question: 'Если в полночь идёт дождь, может ли через 72 часа быть солнечная погода?', answer: 'Нет, через 72 часа снова будет полночь.', category: 'Подвох' },
  { question: 'Что имеет много зубов, но не кусается?', answer: 'Расчёска.', category: 'Загадки' },
  { question: 'Как называется место, где вчера становится завтра?', answer: 'Словарь: слова «вчера» и «завтра» стоят рядом по алфавиту? Это загадка с подвохом.', category: 'Загадки' }
];

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

let currentAudio: HTMLAudioElement | null = null;
const wrongRoasts = [
  'Это был ответ или попытка вызвать скорую помощь мозгу?',
  'Мощно. Но совершенно мимо!',
  'Даже Google сейчас сделал вид, что не услышал.',
  'Твой мозг ушёл на новогодние каникулы?',
  'Ответ настолько неправильный, что стал почти правильным.',
  'Кажется, ты нажал кнопку раньше, чем подумал.',
  'Уверенность на миллион, точность на ноль!',
  'Ничего страшного. Ошибаться — это твой талант.',
  'Так, кто-нибудь, верните ему инструкцию к мозгу!',
  'Я бы засчитал, но совесть не позволяет.',
  'Это был смелый, но юридически сомнительный ответ.',
  'Ты сейчас сам понял, что сказал?',
  'Зато быстро. Жаль, что неправильно.',
  'Ответ принят. И отправлен обратно.',
  'Кажется, вопрос был слишком умным для этой комнаты.',
  'Не переживай, даже калькулятор иногда зависает.',
  'Твой ответ ушёл не в ту вселенную.',
  'АХАХА! Ладно, следующий!',
  'С таким ответом можно смело идти на конкурс фантазии.',
  'Мимо кассы, но спасибо за участие!',
  'Это было больно даже слушать.',
  'Ты точно не перепутал игру с лотереей?',
  'В голове было красиво, а вслух получилось вот это.',
  'У нас тут викторина, а не соревнование по угадыванию!',
  'Ответ настолько неожиданный, что я почти испугался.',
  'Попытка засчитана. Ответ — нет.',
  'Мозг загрузился, но интернет не подключился.',
  'Ты сейчас обидел сам вопрос.',
  'Так, давайте сделаем вид, что этого не было.',
  'Не тот ответ, зато какая подача!',
  'Тебе бы в стендап, а не в интеллектуальную игру.',
  'Вопрос был простой. Но ты нашёл третий путь.',
  'Сейчас даже соперники за тебя переживают.',
  'Уверенно ошибаться — тоже своего рода искусство.',
  'Ответ не верный, но настроение поднял!',
  'Кажется, ты отвечал на другой вопрос.',
  'Почти! Хотя нет, совсем не почти.',
  'Пожалуйста, не выключай мозг до конца игры.',
  'Это был исторический промах!',
  'Следующий! Пока этот ответ не стал вирусным!'
];

const correctPraises = [
  'Вот это голова! Красавчик!',
  'Есть! Мозги на месте!',
  'Ого! Кто-то сегодня подготовился!',
  'Красиво! Забирай заслуженное очко!',
  'Вот это скорость и точность!',
  'Наконец-то достойный ответ!',
  'Браво! Даже я впечатлён!',
  'Отлично! Так держать!',
  'Вот он, наш интеллектуальный монстр!',
  'Чётко! Без лишних движений!',
  'Есть контакт! Плюс одно очко!',
  'А ты опасный игрок!',
  'Красота! Уважение!',
  'Вот за это мы и любим викторины!',
  'Мощно! Продолжай в том же духе!'
];

let lastWrongRoastIndex = -1;
let lastCorrectPraiseIndex = -1;

function getRandomPhrase(phrases: string[], lastIndex: number) {
  if (phrases.length <= 1) return { phrase: phrases[0], index: 0 };

  let index = Math.floor(Math.random() * phrases.length);

  while (index === lastIndex) {
    index = Math.floor(Math.random() * phrases.length);
  }

  return { phrase: phrases[index], index };
}
async function speak(text: string) {
  if (typeof window === 'undefined') return;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  try {
    const response = await fetch('/api/speak', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
    });

    if (!response.ok) throw new Error('ElevenLabs error');

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    currentAudio = new Audio(url);

    currentAudio.onended = () => {
      URL.revokeObjectURL(url);
      currentAudio = null;
    };

    await currentAudio.play();
  } catch (error) {
    console.error('Ошибка голоса:', error);

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'ru-RU';
    window.speechSynthesis.speak(utterance);
  }
}
const buttonStyle: React.CSSProperties = {
  border: 'none',
  borderRadius: 14,
  padding: '13px 18px',
  fontSize: 16,
  fontWeight: 800,
  cursor: 'pointer',
  color: 'white',
  background: '#7c3aed',
};

const panelStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.08)',
  border: '1px solid rgba(255,255,255,0.13)',
  borderRadius: 20,
  padding: 20,
};

export default function Page() {
  const [mode, setMode] = useState<'home' | 'host' | 'player'>('host');
  const [roomCode, setRoomCode] = useState('');
  const [nickname, setNickname] = useState('');
  const [room, setRoom] = useState<Room | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [playerId, setPlayerId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [questionOrder, setQuestionOrder] = useState<number[]>([]);
  const [questionIndex, setQuestionIndex] = useState(-1);
  const [showAnswer, setShowAnswer] = useState(false);
  const [hostMessage, setHostMessage] = useState('Ну что, народ, готовы проверить свои мозги?');
  const [hostMood, setHostMood] = useState<'idle' | 'happy' | 'tease' | 'shock'>('idle');

  const sortedPlayers = useMemo(
    () => [...players].sort((a, b) => b.score - a.score),
    [players]
  );

  const currentBuzz = players.find((p) => p.buzzed_at !== null);

useEffect(() => {
  const params = new URLSearchParams(window.location.search);
  const code = params.get('room');

  if (code) {
    setRoomCode(code.toUpperCase());
    setMode('player');
  } else {
    createRoom();
  }
}, []);

  useEffect(() => {
    if (!room?.code) return;

    const roomChannel = supabase
      .channel(`room-${room.code}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'rooms', filter: `code=eq.${room.code}` },
        (payload) => {
          if (payload.new) setRoom(payload.new as Room);
        }
      )
      .subscribe();

    const playersChannel = supabase
      .channel(`players-${room.code}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'players', filter: `room_code=eq.${room.code}` },
        () => {
          loadPlayers(room.code);
        }
      )
      .subscribe();

    loadPlayers(room.code);

    return () => {
      supabase.removeChannel(roomChannel);
      supabase.removeChannel(playersChannel);
    };
  }, [room?.code]);

  async function loadPlayers(code: string) {
    const { data, error: loadError } = await supabase
      .from('players')
      .select('*')
      .eq('room_code', code);

    if (!loadError && data) setPlayers(data as Player[]);
  }

  async function createRoom() {
    setLoading(true);
    setError('');
    try {
      const code = Math.random().toString(36).substring(2, 6).toUpperCase();
      const token = crypto.randomUUID();

      const { data, error: createError } = await supabase
        .from('rooms')
        .insert({
          code,
          status: 'waiting',
          question: '',
          answer: '',
          question_no: -1,
          host_token: token,
        })
        .select()
        .single();

      if (createError) throw createError;

      setRoom(data as Room);
      setRoomCode(code);
      setQuestionOrder(shuffle(questions.map((_, index) => index)));
      setQuestionIndex(-1);
      setMode('host');
      setHostMessage('Комната открыта! Пусть игроки подключаются. И да начнётся мясо!');
      setHostMood('happy');
      speak('Комната открыта! Подключайтесь, народ!');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось создать комнату');
    } finally {
      setLoading(false);
    }
  }

  async function joinRoom() {
    if (!roomCode.trim() || !nickname.trim()) {
      setError('Введи код комнаты и своё имя.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const code = roomCode.trim().toUpperCase();
      const { data: foundRoom, error: roomError } = await supabase
        .from('rooms')
        .select('*')
        .eq('code', code)
        .single();

      if (roomError || !foundRoom) throw new Error('Комната не найдена. Проверь код.');

      const { data: newPlayer, error: joinError } = await supabase
        .from('players')
        .insert({
          room_code: code,
          nickname: nickname.trim().slice(0, 20),
          score: 0,
          buzzed_at: null,
        })
        .select()
        .single();

      if (joinError) throw joinError;

      setRoom(foundRoom as Room);
      setPlayerId((newPlayer as Player).id);
      setMode('player');
      await loadPlayers(code);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Не удалось подключиться');
    } finally {
      setLoading(false);
    }
  }

  async function nextQuestion() {
    if (!room) return;

    const nextIndex = questionIndex + 1;

    if (nextIndex >= questionOrder.length) {
      setHostMessage('Всё! Вопросы закончились. Выжили сильнейшие!');
      setHostMood('shock');
      speak('Всё! Вопросы закончились. Выжили сильнейшие!');
      await supabase.from('rooms').update({
        status: 'finished',
        question: 'Игра окончена!',
        answer: '',
      }).eq('code', room.code);
      return;
    }

    const selectedQuestion = questions[questionOrder[nextIndex]];

    setQuestionIndex(nextIndex);
    setShowAnswer(false);

    await supabase.from('players')
      .update({ buzzed_at: null })
      .eq('room_code', room.code);

    const { error: updateError } = await supabase
      .from('rooms')
      .update({
        status: 'question',
        question: selectedQuestion.question,
        answer: selectedQuestion.answer,
        question_no: nextIndex + 1,
      })
      .eq('code', room.code);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setHostMessage(`Вопрос номер ${nextIndex + 1}. Внимание на экран!`);
    setHostMood('idle');
    speak(`Вопрос номер ${nextIndex + 1}. ${selectedQuestion.question}`);
  }

  async function buzz() {
    if (!room || !playerId || currentBuzz) return;

    const { error: buzzError } = await supabase
      .from('players')
      .update({ buzzed_at: new Date().toISOString() })
      .eq('id', playerId)
      .eq('room_code', room.code)
      .is('buzzed_at', null);

    if (buzzError) {
      setError(buzzError.message);
      return;
    }

    await loadPlayers(room.code);
  }

  async function gradeAnswer(correct: boolean) {
  if (!room || !currentBuzz) return;

  if (correct) {
    const { error: scoreError } = await supabase
      .from('players')
      .update({
        score: currentBuzz.score + 1,
        buzzed_at: null,
      })
      .eq('id', currentBuzz.id);

    if (scoreError) {
      setError(scoreError.message);
      return;
    }

    const result = getRandomPhrase(correctPraises, lastCorrectPraiseIndex);
    lastCorrectPraiseIndex = result.index;

    const phrase = `${currentBuzz.nickname}, ${result.phrase}`;

    setHostMessage(phrase);
    setHostMood('happy');
    speak(phrase);
  } else {
    const { error: missError } = await supabase
      .from('players')
      .update({ buzzed_at: null })
      .eq('id', currentBuzz.id);

    if (missError) {
      setError(missError.message);
      return;
    }

    const result = getRandomPhrase(wrongRoasts, lastWrongRoastIndex);
    lastWrongRoastIndex = result.index;

    const phrase = `${currentBuzz.nickname}, ${result.phrase}`;

    setHostMessage(phrase);
    setHostMood('tease');
    speak(phrase);
  }

  await loadPlayers(room.code);
}
  async function revealAnswer() {
    if (!room) return;
    setShowAnswer(true);
    setHostMessage(`Правильный ответ: ${room.answer}`);
    setHostMood('shock');
    speak(`Правильный ответ: ${room.answer}`);
  }

  const joinUrl = typeof window !== 'undefined' && room
    ? `${window.location.origin}/?room=${room.code}`
    : '';

  const qrUrl = joinUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(joinUrl)}`
    : '';

  return (
    <main style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at top, #30205c 0%, #100d20 55%, #080710 100%)',
      color: 'white',
      padding: '24px 16px 50px',
      fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{ maxWidth: 1050, margin: '0 auto' }}>
        <header style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ fontSize: 13, letterSpacing: 5, color: '#c4b5fd', fontWeight: 900 }}>
            THE ULTIMATE QUIZ SHOW
          </div>
          <h1 style={{
            fontSize: 'clamp(38px, 8vw, 72px)',
            margin: '8px 0',
            fontWeight: 1000,
            letterSpacing: -3,
            textShadow: '0 5px 30px #7c3aed',
          }}>
            BRYAK PARTY
          </h1>
          <p style={{ color: '#c4b5fd', margin: 0 }}>
            150 вопросов. Один победитель. Ноль пощады.
          </p>
        </header>

        {error && (
          <div style={{
            ...panelStyle,
            borderColor: '#ef4444',
            color: '#fecaca',
            marginBottom: 18,
          }}>
            {error}
          </div>
        )}

        {mode === 'home' && (
          <section style={{ ...panelStyle, maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
            <Host message="Добро пожаловать на BRYAK PARTY! Сейчас узнаем, кто тут гений, а кто просто красиво сидит." mood="happy" />
            <h2>Кто сегодня главный?</h2>
            <button
              style={{ ...buttonStyle, width: '100%', marginBottom: 12, background: '#7c3aed' }}
              onClick={createRoom}
              disabled={loading}
            >
              {loading ? 'Создаём комнату...' : '🎤 Я ВЕДУЩИЙ'}
            </button>
            <button
              style={{ ...buttonStyle, width: '100%', background: '#0891b2' }}
              onClick={() => setMode('player')}
            >
              📱 Я ИГРОК
            </button>
          </section>
        )}

        {mode === 'player' && !playerId && (
          <section style={{ ...panelStyle, maxWidth: 440, margin: '0 auto', textAlign: 'center' }}>
            <h2>Подключение к игре</h2>
            <p style={{ color: '#c4b5fd' }}>Введи код с экрана ведущего и своё имя.</p>
            <input
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="КОД КОМНАТЫ"
              maxLength={8}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: 15,
                borderRadius: 12,
                border: '1px solid #6d5a9d',
                background: '#171329',
                color: 'white',
                fontSize: 22,
                textAlign: 'center',
                marginBottom: 12,
                fontWeight: 900,
                letterSpacing: 4,
              }}
            />
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="ТВОЁ ИМЯ"
              maxLength={20}
              style={{
                width: '100%',
                boxSizing: 'border-box',
                padding: 15,
                borderRadius: 12,
                border: '1px solid #6d5a9d',
                background: '#171329',
                color: 'white',
                fontSize: 18,
                textAlign: 'center',
                marginBottom: 14,
              }}
            />
            <button
              style={{ ...buttonStyle, width: '100%', background: '#0891b2' }}
              onClick={joinRoom}
              disabled={loading}
            >
              {loading ? 'Подключаем...' : 'ВОЙТИ В ИГРУ'}
            </button>
          </section>
        )}

        {mode === 'player' && playerId && room && (
          <section style={{ maxWidth: 560, margin: '0 auto', textAlign: 'center' }}>
            <div style={panelStyle}>
              <div style={{ color: '#c4b5fd', fontSize: 13, letterSpacing: 3 }}>ТВОЯ КОМАНДА</div>
              <h2 style={{ fontSize: 30, margin: '8px 0' }}>{nickname}</h2>
              <div style={{ fontSize: 18, color: '#c4b5fd' }}>Комната: {room.code}</div>
              <div style={{
                margin: '20px 0',
                padding: 18,
                borderRadius: 15,
                background: '#171329',
                fontSize: 20,
                fontWeight: 800,
              }}>
                {room.question || 'Ждём вопрос от ведущего...'}
              </div>

              {currentBuzz?.id === playerId ? (
                <div style={{ fontSize: 25, color: '#4ade80', fontWeight: 900 }}>
                  🔥 ТЫ ПЕРВЫЙ! ОТВЕЧАЙ!
                </div>
              ) : currentBuzz ? (
                <div style={{ color: '#fbbf24', fontSize: 18 }}>
                  {currentBuzz.nickname} отвечает. Ждём вердикт ведущего...
                </div>
              ) : room.status === 'finished' ? (
                <div style={{ fontSize: 24, fontWeight: 900 }}>ИГРА ОКОНЧЕНА!</div>
              ) : (
                <button
                  onClick={buzz}
                  disabled={!room.question || room.status !== 'question'}
                  style={{
                    ...buttonStyle,
                    width: '100%',
                    padding: '25px 15px',
                    fontSize: 30,
                    background: '#dc2626',
                    opacity: room.question && room.status === 'question' ? 1 : 0.4,
                    boxShadow: '0 8px 0 #7f1d1d',
                  }}
                >
                  ЖМАК! 🔴
                </button>
              )}
            </div>

            <div style={{ ...panelStyle, marginTop: 16 }}>
              <h3>🏆 Табло</h3>
              {sortedPlayers.map((p, i) => (
                <div key={p.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '9px 4px',
                  borderBottom: '1px solid #ffffff18',
                }}>
                  <span>{i + 1}. {p.nickname}</span>
                  <b>{p.score}</b>
                </div>
              ))}
            </div>
          </section>
        )}

        {mode === 'host' && room && (
          <section>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 18,
              alignItems: 'start',
            }}>
              <div style={panelStyle}>
                <Host message={hostMessage} mood={hostMood} />
                <div style={{
                  marginTop: 12,
                  textAlign: 'center',
                  background: '#171329',
                  borderRadius: 14,
                  padding: 14,
                }}>
                  <div style={{ color: '#c4b5fd', fontSize: 12, letterSpacing: 3 }}>КОД КОМНАТЫ</div>
                  <div style={{ fontSize: 42, fontWeight: 1000, letterSpacing: 8 }}>{room.code}</div>
                </div>

                <div style={{ textAlign: 'center', marginTop: 16 }}>
                  {qrUrl && (
                    <img
                      src={qrUrl}
                      alt="QR-код для подключения"
                      width={220}
                      height={220}
                      style={{ borderRadius: 12, background: 'white', padding: 8 }}
                    />
                  )}
                  <p style={{ color: '#c4b5fd', fontSize: 13 }}>
                    Сканируйте QR-код телефоном
                  </p>
                  <button
                    style={{ ...buttonStyle, background: '#334155', width: '100%' }}
                    onClick={() => {
                      navigator.clipboard.writeText(joinUrl);
                      setHostMessage('Ссылка скопирована! Отправляй игрокам.');
                    }}
                  >
                    📋 СКОПИРОВАТЬ ССЫЛКУ
                  </button>
                </div>
              </div>

              <div style={panelStyle}>
                <div style={{ color: '#c4b5fd', fontSize: 12, letterSpacing: 3 }}>ТЕКУЩИЙ ВОПРОС</div>
                <div style={{ fontSize: 14, color: '#c4b5fd', marginTop: 6 }}>
                  {room.question_no >= 0 ? `ВОПРОС ${room.question_no} / ${questions.length}` : 'ИГРА ЕЩЁ НЕ НАЧАЛАСЬ'}
                </div>
                <h2 style={{ fontSize: 27, lineHeight: 1.25, minHeight: 100 }}>
                  {room.question || 'Игроки подключаются. Нажимай «Начать игру»!'}
                </h2>

                {currentBuzz ? (
                  <div style={{
                    background: '#7f1d1d',
                    padding: 16,
                    borderRadius: 14,
                    margin: '16px 0',
                    textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 13, letterSpacing: 2 }}>ПЕРВЫМ НАЖАЛ КНОПКУ</div>
                    <div style={{ fontSize: 32, fontWeight: 1000 }}>{currentBuzz.nickname}</div>
                    <div style={{ color: '#fecaca' }}>Слушаем ответ!</div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
                      <button
                        style={{ ...buttonStyle, background: '#16a34a', flex: 1 }}
                        onClick={() => gradeAnswer(true)}
                      >
                        ✓ ВЕРНО +1
                      </button>
                      <button
                        style={{ ...buttonStyle, background: '#dc2626', flex: 1 }}
                        onClick={() => gradeAnswer(false)}
                      >
                        ✕ МИМО
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ color: '#c4b5fd', padding: 14, textAlign: 'center' }}>
                    {room.question ? 'Пока никто не нажал кнопку.' : 'Готовы? Запускай первый вопрос!'}
                  </div>
                )}

                {room.question && (
                  <button
                    style={{ ...buttonStyle, width: '100%', background: '#334155', marginBottom: 10 }}
                    onClick={revealAnswer}
                  >
                    👀 ПОКАЗАТЬ ОТВЕТ
                  </button>
                )}

                {showAnswer && (
                  <div style={{
                    background: '#14532d',
                    borderRadius: 12,
                    padding: 14,
                    marginBottom: 12,
                    fontSize: 18,
                    fontWeight: 800,
                  }}>
                    Ответ: {room.answer}
                  </div>
                )}

                <button
                  style={{ ...buttonStyle, width: '100%', background: '#7c3aed', padding: 18, fontSize: 20 }}
                  onClick={nextQuestion}
                  disabled={room.status === 'finished'}
                >
                  {room.question_no < 0 ? '🚀 НАЧАТЬ ИГРУ' : '➡️ СЛЕДУЮЩИЙ ВОПРОС'}
                </button>

                <p style={{ color: '#a78bfa', textAlign: 'center', fontSize: 12 }}>
                  Вопросы перемешиваются случайно. Повторов в одной игре нет.
                </p>
              </div>
            </div>

            <div style={{ ...panelStyle, marginTop: 18 }}>
              <h2 style={{ textAlign: 'center', marginTop: 0 }}>🏆 ТАБЛО ИГРОКОВ</h2>
              {sortedPlayers.length === 0 ? (
                <p style={{ textAlign: 'center', color: '#c4b5fd' }}>Пока никого нет. Ждём народ...</p>
              ) : (
                sortedPlayers.map((p, i) => (
                  <div key={p.id} style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 10,
                    padding: 12,
                    marginBottom: 7,
                    borderRadius: 12,
                    background: i === 0 ? '#713f12' : '#171329',
                    border: p.buzzed_at ? '2px solid #ef4444' : '1px solid #ffffff12',
                  }}>
                    <div style={{ fontWeight: 800 }}>
                      {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `${i + 1}.`} {p.nickname}
                      {p.buzzed_at && <span style={{ color: '#fca5a5' }}> — ОТВЕЧАЕТ!</span>}
                    </div>
                    <div style={{ fontSize: 22, fontWeight: 1000 }}>{p.score}</div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
