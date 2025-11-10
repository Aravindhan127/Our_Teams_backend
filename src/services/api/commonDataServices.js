
import { Location } from "../../models";
const { Op, Sequelize } = require('sequelize');

const commonDataServices = {

    async getCommonData(req, res) {
        const { orgId } = req.loggedInUser;
        const { listType, search, state, country, isFilterData = false } = req.query;
        let listData = [];
        let dataCount = null;

        const sequelize = req.sequelizeInstance;
        const db = req.db;
        try {

            if (listType == 'city') {
                const whereConditions = {
                    ...(search && {
                        [Op.or]: {
                            city: { [Op.like]: `%${search}%` },
                        }
                    }),
                    ...(state && {
                        state: { [Op.like]: `${state}` },
                    }),
                    ...(country && {
                        country: { [Op.like]: `${country}` },
                    }),
                    ...(!search && isFilterData && {
                        city: { [Op.notIn]: ['undefined'] }
                    })
                };

                const { rows, count } = isFilterData ? await db.InstFilterLocation.findAndCountAll({
                    where: whereConditions,
                    attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('city')), 'city']],
                    order: [['city', 'ASC']],
                }) : await Location.findAndCountAll({
                    where: whereConditions,
                    attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('city')), 'city']],
                    order: [['city', 'ASC']],
                });
                listData = rows;

            } else if (listType == 'state') {

                const whereConditions = {
                    ...(search && {
                        state: { [Op.like]: `%${search}%` },
                    }),
                    ...(country && {
                        country: { [Op.like]: `${country}` },
                    }),
                    ...(!search && isFilterData && {
                        state: { [Op.notIn]: ['undefined'] }
                    })
                };

                const { rows, count } = isFilterData ? await db.InstFilterLocation.findAndCountAll({
                    where: whereConditions,
                    attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('state')), 'state']],
                    order: [['state', 'ASC']],
                }) : await Location.findAndCountAll({
                    where: whereConditions,
                    attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('state')), 'state']],
                    order: [['state', 'ASC']],
                });

                listData = rows;

            } else if (listType == 'country') {

                const whereConditions = {
                    ...(search && {
                        country: { [Op.like]: `%${search}%` },
                    }),

                    ...(!search && isFilterData && {
                        country: { [Op.notIn]: ['undefined'] }
                    })
                };

                let rowsData = null;
                if (isFilterData) {
                    let { rows, count } = await db.InstFilterLocation.findAndCountAll({
                        where: whereConditions,
                        attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('country')), 'country']],
                        order: [['country', 'ASC']],
                    });
                    rowsData = rows;
                } else {
                    rowsData = await Location.findAll({
                        attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('country')), 'country']],
                        where: whereConditions,
                        order: [['country', 'ASC']],
                    });
                }

                listData = rowsData;

            } else if (listType == 'job') {

                const whereConditions = {
                    ...(search && {
                        filterValue: { [Op.like]: `%${search}%` },
                    }),
                    filterCategory: 'job',
                    orgId
                };

                const { rows, count } = await db.InstFilterType.findAndCountAll({
                    where: whereConditions,
                    attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('filterValue')), 'filterValue']],
                    order: [['filterValue', 'ASC']],
                });

                listData = rows;
                dataCount = count;

            } else if (listType == 'company') {

                const whereConditions = {
                    ...(search && {
                        filterValue: { [Op.like]: `%${search}%` },
                    }),
                    filterCategory: 'company',
                    orgId
                };

                const { rows, count } = await db.InstFilterType.findAndCountAll({
                    where: whereConditions,
                    attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('filterValue')), 'filterValue']],
                    order: [['filterValue', 'ASC']],
                });

                listData = rows;
                dataCount = count;

            } else if (listType == 'passoutYear') {
                const { rows, count } = await db.InstCollegeUser.findAndCountAll({
                    where: {
                        orgId,
                        passoutYear: { [Op.gt]: 0 }
                    },
                    attributes: [[Sequelize.fn('DISTINCT', Sequelize.col('passoutYear')), 'passoutYear']],
                    order: [['passoutYear', 'ASC']],
                });

                listData = rows;
                dataCount = count;

            }

            return {
                listData, dataCount
            }

        } catch (error) {
            throw new CustomError(error.message || userApiResponses.INTERNAL_SERVER_ERROR, error.statusCode || StatusCodes.INTERNAL_SERVER_ERROR);

        } finally {
            // await sequelize.close();
        }

    }

}

module.exports = commonDataServices;