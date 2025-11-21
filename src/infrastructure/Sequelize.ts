// import { Sequelize } from "sequelize";

// export const sequelize = new Sequelize(
//     process.env.POSTGRES_DB!,
//     process.env.POSTGRES_USER!,
//     process.env.POSTGRES_PASSWORD,{
//     host: 'localhost',
//     dialect: 'postgres'
//   }
// )

// export async function connectSequelize() {
//     try{
//         await sequelize.authenticate();
//         console.log("connected")
//     }catch(error){
//         console.error("Erro ao iniciar Sqlize", error)
//         process.exit(1)
//     }
// }