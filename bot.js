const { Bot, InlineKeyboard } = require("grammy");
const { userInfo } = require("os");


const bot = new Bot("");  

const userStatistic = new Map();

let station = 'defolt'

//======================================== Клавиатуры ========================================
const menuKeyboard = new InlineKeyboard()
    .text('Начать игру (Орёл/Решка)', 'start_game')
    .text('Статистика (Орёл/Решка)','statistic')
    .row()
    .text('Начать игру (Магический шар)', 'start_game_magic')

const playKeyboard = new InlineKeyboard()
    .text('Орёл','orel')
    .text('Решка','reshka');

const playAgain = new InlineKeyboard()
    .text('Сыграть ещё раз','play_again');
const playMagic = new InlineKeyboard()
    .text('Спросить шар','magic_ask')
    .text('История вопросов','magic_history');

const playMagicAgain = new InlineKeyboard()
    .text('Спросить ещё раз','magic_ask_again');
//======================================== Обработка клавиатуры ========================================
bot.callbackQuery('start_game_magic',(ctx)=>{
    ctx.deleteMessage();
    ctx.answerCallbackQuery();
    ctx.reply('Выбери действие: ',{reply_markup: playMagic});
})


bot.callbackQuery('start_game', (ctx)=>{
    //удаляем последнее сообщение
    ctx.deleteMessage();
    //чтобы кнопка вечно не грузилась
    ctx.answerCallbackQuery();

    ctx.reply('Выбери: ',{reply_markup: playKeyboard});
})

bot.callbackQuery('magic_ask',(ctx)=>{
    station = 'answer'
    ctx.deleteMessage();
    ctx.answerCallbackQuery();
    
})

bot.callbackQuery('magic_ask_again',(ctx)=>{
    station = 'answer'
    ctx.deleteMessage();
    ctx.answerCallbackQuery();
    ctx.reply("Выберите действие: ",{reply_markup: playMagic});
})

bot.callbackQuery('statistic', (ctx)=>{
    ctx.deleteMessage();
    ctx.answerCallbackQuery();
    let user = userStatistic.get(ctx.from.id)
    ctx.reply(`
        
        Побед: ${user.wins}, Поражений: ${user.loses}

        `)
})

bot.callbackQuery('orel', (ctx)=>{
    ctx.deleteMessage();
    ctx.answerCallbackQuery();
    //функция игры
    play(ctx);
})

bot.callbackQuery('reshka', (ctx)=>{
    ctx.deleteMessage();
    ctx.answerCallbackQuery();
    //функция игры
    play(ctx);
})

bot.callbackQuery('play_again', (ctx)=>{
    //удаляем последнее сообщение
    ctx.deleteMessage();
    //чтобы кнопка вечно не грузилась
    ctx.answerCallbackQuery();

    ctx.reply('Выбери: ',{reply_markup: playKeyboard});
})

//======================================== Функционал ========================================

function magic (ctx){
    const positive = ['Безусловно!','Да, это так!','Конечно','Внатуре','Так-точно','Определённо',"100%",'Отвечаю так и будет'];
    const neitral = ['Возможно','Сложно сказать точно','Неодназначно','Хз','Может быть','Наверное','Не могу знать точно','Неточно'];
    const negative = ['Нет шансов','Не стоит рассчитывать','Не стоит','Такого не бывает'];

    let chooseMood = Math.floor(Math.random()*3)
    let chooseAnswer = 0;
    switch (chooseMood){
        case 0:
            chooseAnswer = Math.floor(Math.random()*positive.length);
            ctx.reply(`Вы спросили:  ${ctx.message.text} \n Шар говорит: ${positive[chooseAnswer]}`,{reply_markup: playMagicAgain});
            break;
        case 1:
            chooseAnswer = Math.floor(Math.random()*neitral.length);
            ctx.reply(`Вы спросили:  ${ctx.message.text} \n Шар говорит: ${neitral[chooseAnswer]}`,{reply_markup: playMagicAgain});
            break;
        case 2:
            chooseAnswer = Math.floor(Math.random()*negative.length);
            ctx.reply(`Вы спросили:  ${ctx.message.text} \n Шар говорит: ${negative[chooseAnswer]}`,{reply_markup: playMagicAgain});
            break;
    }

}


function play (ctx){
    let isWin = Math.random() > 0.5;
    let choose = ctx.match;
    updateUserScore(ctx.from.id,isWin)
    if(isWin){
        if(choose == 'reshka'){
            ctx.reply('Выпала решка! Ты победил 😍',{reply_markup: playAgain})
        }else{
            ctx.reply('Выпал орёл! Ты победил 😍', {reply_markup: playAgain})
        }
    }else{
        if(choose == 'reshka'){
            ctx.reply('Выпала орёл! Ты проиграл! 💩 ',{reply_markup: playAgain})
        }else{
            ctx.reply('Выпала решка! Ты проиграл! 💩', {reply_markup: playAgain})
        }
    }
}

function saveUser(user_id){
    //если пользователь уже есть в колекции выходим из функции
    if(userStatistic.get(user_id)) return;
    userStatistic.set(user_id, {wins: 0, loses: 0})

    console.log('Пользователь сохранён: ', userStatistic)
}

function updateUserScore(user_id, isWin){
    //если пользователя нет сохраняем его   
    if(!userStatistic.get(user_id)) saveUser(user_id);

    let user = userStatistic.get(user_id);

    if(isWin){
        user.wins+=1;
    }else{
        user.loses+=1;
    }

    console.log('Пользователь обновлён: ',user)
}

bot.command('start', (ctx)=>{
    saveUser(ctx.from.id);
    console.log(ctx);
    ctx.reply('Добрый день ' + ctx.from.first_name + ' я ничего не умею\nВыбери действие: ',{
        reply_markup: menuKeyboard
    });
})

bot.command('help', (ctx)=>{
    console.log(ctx);
    ctx.reply(`Вот список доступных команд: \n/start: Выводит информацию о боте\n/help: выводит список доступных команд\n/image: отправляет случайную картинку`);
})

bot.command('image', (ctx)=>{
    console.log(ctx);
    let images = [
        'https://www.meme-arsenal.com/memes/807556176616a9f84af95233121a8bcc.jpg',
        'https://i.pinimg.com/736x/5d/a3/60/5da360c98b9af0ad709fe18606992229.jpg',
        'https://i.pinimg.com/474x/66/83/47/668347dcba27889941695a3c9253f8de.jpg?nii=t'
    ]
    let randNumber = Math.floor(Math.random()*images.length);
    ctx.replyWithPhoto(images[randNumber]);
})

bot.on('message', (context)=> {
    if (station == 'answer'){
        magic(context)
        station = 'defolt'
    }else if(station == 'defolt'){
        console.log(context.message);
        if(context.message.text[0]==='/'){
            context.react('👎')
            context.reply(`Вы ввели неизвестную команду, используйте /help для списка доступных команд!!`)
        }else{
            context.reply(context.message.text.split('').reverse().join(''));
        }    
    }
})

bot.start();