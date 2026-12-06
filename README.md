
## Проверка API

Запустите backend и тестовую базу, затем в отдельной папке выполните:

```bash
git clone https://git.sourcecraft.dev/practicum/tests-web-larek-express.git
cd tests-web-larek-express
BASE_URL=http://localhost/api/ bash api/run.sh
```

Нужен Node.js 18 или новее. Проверки изменяют данные: используйте отдельную тестовую базу. Результаты выводятся в консоль и `api/test-results/results.json`.
