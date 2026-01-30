const http = require("http")
const { read_file, write_file } = require("./api/file_system.js")
const { v4 } = require("uuid")
const option = { "Control-Type": "application/json", "Acces-Control-Allow-Orign": "*" }
const bcrypt = require("bcryptjs")

const app = http.createServer((req, res) => {
    const reqId = req.url.split("/")[req.url.split("/").pop]
    if (req.url === "/register" && req.method === "POST") {
        req.on("data", async (chunk) => {
            const { username, email, password } = JSON.parse(chunk)

            if (!username || !email || !password) {
                res.writeHead(400, option)
                return res.end(JSON.stringify({
                    massage: "hammasi  !"
                }))
            }

            const users = read_file("hodimlar.json")

            foundedEmail = users.find((item) => item.email === email)

            if (foundedEmail) {
                res.writeHead(400, option)
                return res.end(JSON.stringify({
                    massage: "hodim mavjud !"
                }))
            }
            foundedUsername = users.find((item) => item.username === username)

            if (foundedUsername) {
                res.writeHead(400, option)
                return res.end(JSON.stringify({
                    massage: "hodim mavjud !"
                }))
            }
            const hash = await bcrypt.hash(password, 12)




            users.push({
                id: v4(),
                username,
                email,
                password: hash,
            })
            write_file("hodimlar.json", users)
            res.writeHead(201, option)
            res.end(
                JSON.stringify({
                    massage: "registred"
                })
            )
        })

    }

    //login
    if (req.url === '/login' && req.method === "POST") {
        req.on("data", async (chunk) => {
            const { email, password } = JSON.parse(chunk)


            if (!email || !password) {
                res.writeHead(400, option)
                return res.end(JSON.stringify({
                    massage: "hammasi bor !"
                }))
            }

            const users = read_file("hodimlar.json")
            const foundedUser = users.find((item) => item.email === email)
            if (!foundedUser) {
                res.writeHead(401, option)
                return res.end(JSON.stringify({
                    massage: "not found"
                }))
            }
            const decode = await bcrypt.compare(password, foundedUser.password)

            if (decode) {
                res.writeHead(200, option)
                return res.end(JSON.stringify({
                    massage: "succes",
                    token: btoa(Date.now() + foundedUser.email)
                }))

            } else {
                res.writeHead(401, option)
                return res.end(JSON.stringify({
                    massage: "wrong"
                }))
            }
        })
    }
    //drugs///
    //get
    if (req.url === "/all_drugs" && req.method === "GET") {
        const fileData = read_file("drugs.json")

        res.writeHead(200, option)
        res.end(JSON.stringify(fileData))
    }
    //get one
    if (req.url === `/ get_drugs/${reqId}` && req.method === "PUT") {
        const fileData = read_file("drugs.json")
        const foundedDrugs = fileData.find((item) => item.id === reqId)
        if (!foundedDrugs) {
            res.writeHead(404, option)
            return res.end(
                JSON.stringify({
                    massage: " drug is not found"
                })
            )
        }


    }
    //post
    if (req.url === "/add_drugs" && req.method === "POST") {
        req.on("data", (userData) => {
            console.log(JSON.parse(userData));
            const data = JSON.parse(userData)
            const { title, price, } = data
            const fileData = read_file("drugs.json")
            fileData.push({
                id:v4(),
                title,
                price
            })
            write_file("drugs.json", fileData)
            res.writeHead(201, option)
            res.end(JSON.stringify({
                massage: "Created"
            }))

        })
    }
    //update//
    if (req.url === "/update_drugs" + reqId && req.method === "PUT") {
        req.on("data", (chunk) => {
            const data = JSON.parse(chunk)
            const { title, price } = data
            const fileData = read_file("drugs.json")
            const foundedDrugs = fileData.find((item) => item.id === reqId)
            if (!foundedDrugs) {
                res.writeHead(404, option)
                return res.end(JSON.stringify({
                    massage: " not found"
                }))
            }
            fileData.forEach((item) => {
                if (item.id === reqId) {
                    item.title = title ? title : item.title
                    item.price = price ? price : item.price

                }
            })
            res.writeHead(200, option)
            write_file("hospital.json", fileData)
            res.end(JSON.stringify({
                massage: "update"
            }))
        })
    }
    //delate
    if (req.url === "/delete_drugs" + req.id && req.method === "DELETE") {
        const fileData = read_file("drugs.json")

        const foundedDrugs = fileData.find((item) => item.id === reqId)

        if (!foundedDrugs) {
            res.writeHead(404, option)
            return res.end(JSON.stringify({
                massage: " not found"
            }))
        }

        fileData.forEach((item, idx) => {
            if (item.id === reqId) {
                fileData.splice(idx, 1)

            }
        })

        res.writeHead(200, option)
        write_file("drugs.json", fileData)
        res, end(
            JSON.stringify({
                massage: "deleted"
            })
        )





    }



})
app.listen(3000, () => {
    console.log("server is running");

})