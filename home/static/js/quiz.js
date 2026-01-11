const url = window.location.href;
const quizBox = document.getElementById('quiz-box');
const resultBox = document.getElementById('result-box');
const totalScore = document.getElementById('total');
const timeLeftDisplay = document.querySelector('#time-left');
const startbtn = document.querySelector('.start-button');
const quizForm = document.getElementById('quiz-form');
const csrf = document.getElementsByName('csrfmiddlewaretoken');

const quizTime = quizBox.getAttribute('data-time');
const numQuestions = quizBox.getAttribute('data-questions');
let timerInterval;

const startQuiz = () => {
    $(".ques, .ans, .answer").show();
    $(".start").hide();
    $("#button1").show();
    startTimer(quizTime);
};

const startTimer = (duration) => {
    let timeLeft = duration;
    timeLeftDisplay.innerHTML = timeLeft;
    timerInterval = setInterval(() => {
        timeLeft--;
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            $(".ans").attr("disabled", true);
        }
        timeLeftDisplay.innerHTML = timeLeft;
    }, 1000);
};

$.ajax({
    type: 'GET',
    url: `${url}data`,
    success: function(response) {
        const data = response.data;
        let quizHtml = "";
        data.forEach(ele => {
            for (const [question, answers] of Object.entries(ele)) {
                quizHtml += `
                    <hr class="ques" style="display:none">
                    <div class="mb-2 ques" style="display:none">
                        <b>${question}</b>
                    </div>
                `;
                answers.forEach(answer => {
                    const answerId = `${question}-${answer}`;
                    quizHtml += `
                        <div>
                            <input type="radio" class="ans" style="display:none" id="${answerId}" name="${question}" value="${answer}">
                            <label for="${answerId}" style="display:none" class="answer">${answer}</label>
                        </div>
                    `;
                });
            }
        });
        quizBox.innerHTML = quizHtml;
    },
    error: function(error) {
        console.log(error);
    }
});

const sendData = () => {
    const elements = [...document.getElementsByClassName('ans')];
    const data = {};
    data['csrfmiddlewaretoken'] = csrf[0].value;
    elements.forEach(el => {
        if (el.checked) {
            data[el.name] = el.value;
        } else {
            if (!data[el.name]) {
                data[el.name] = null;
            }
        }
    });

    $.ajax({
        type: 'POST',
        url: `${url}save/`,
        data: data,
        success: function(response) {
            const marks = response.marks;
            quizForm.classList.add('not-visible');
            totalScore.innerHTML = `<h4>Final Score : ${response.score} Out Of ${numQuestions} marks</h4>`;

            marks.forEach(res => {
                const resDiv = document.createElement("div");
                for (const [question, resp] of Object.entries(res)) {
                    resDiv.innerHTML += question;
                    const cls = ['container', 'p-3', 'text-light', 'h6'];
                    resDiv.classList.add(...cls);

                    if (resp == 'not answered') {
                        resDiv.innerHTML += '- not answered';
                        resDiv.classList.add('bg-info');
                    } else {
                        const answer = resp['answered'];
                        const correct = resp['correct_answer'];

                        if (answer == correct) {
                            resDiv.classList.add('bg-success');
                            resDiv.innerHTML += ` answered: ${answer}`;
                        } else {
                            resDiv.classList.add('bg-danger');
                            resDiv.innerHTML += ` | correct answer: ${correct}`;
                            resDiv.innerHTML += ` | answered: ${answer}`;
                        }
                    }
                }
                resultBox.append(resDiv);
            });
        },
        error: function(error) {
            console.log(error);
        }
    });
};

quizForm.addEventListener('submit', e => {
    e.preventDefault();
    sendData();
});

$(document).ready(function() {
    startbtn.addEventListener('click', startQuiz);
    $("#button1").click(function() {
        $(".total").show();
        $("#hide-time").hide();
        clearInterval(timerInterval);
    });
});
