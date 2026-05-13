const LEVEL_HEADER = { version: 0, music: 6, levelspeed: 1, roomWidth: 25946, background: 0, ground: 0 };
const SOLID_RUNS = [
    ["obj_wall", 3446.5, 4483.5, 0, 1],
    ["obj_wall", 3202.5, 4544.5, 0, 1],
    ["obj_wall", 2958.5, 4605.5, 0, 1],
    ["obj_grid6", 18269.5, 4070.5, 0, 1],
    ["obj_grid6", 21502.5, 4070.5, 0, 1],
    ["obj_grid6", 23637.5, 4070.5, 0, 1],
    ["obj_grid6", 18269.5, 4131.5, 0, 1],
    ["obj_grid6", 23637.5, 4131.5, 0, 1],
    ["obj_grid6", 23637.5, 4192.5, 0, 1],
    ["obj_grid6", 22783.5, 4483.5, 0, 1],
    ["obj_grid6", 3446.5, 4544.5, 0, 1],
    ["obj_grid6", 20709.5, 4544.5, 0, 1],
    ["obj_grid6", 22417.5, 4544.5, 0, 1],
    ["obj_grid6", 22783.5, 4544.5, 0, 1],
    ["obj_grid6", 3202.5, 4605.5, 0, 1],
    ["obj_grid6", 3446.5, 4605.5, 0, 1],
    ["obj_grid6", 8997.5, 4300.5, 90, 1],
    ["obj_grid6", 11559.5, 4422.5, 0, 3],
    ["obj_grid6", 14365.5, 4422.5, 0, 6],
    ["obj_grid2", 10888.5, 4300.5, 0, 1],
    ["obj_grid2", 24491.5, 4422.5, 0, 1],
    ["obj_grid2", 6679.5, 4544.5, 0, 1],
    ["obj_grid2", 5154.5, 4605.5, 0, 1],
    ["obj_grid2", 5825.5, 4605.5, 0, 1],
    ["obj_grid2", 14731.5, 4178.5, 90, 1],
    ["obj_grid2", 24491.5, 4191.5, 90, 1],
    ["obj_grid2", 15036.5, 4239.5, 90, 1],
    ["obj_grid2", 16134.5, 4178.5, 180, 1],
    ["obj_grid2", 25345.5, 4191.5, 180, 1],
    ["obj_grid2", 15829.5, 4239.5, 180, 1],
    ["obj_grid2", 10217.5, 4300.5, 270, 1],
    ["obj_grid2", 11132.5, 4300.5, 270, 1],
    ["obj_grid2", 16134.5, 4422.5, 270, 1],
    ["obj_grid2", 25345.5, 4422.5, 270, 1],
    ["obj_grid2", 7472.5, 4544.5, 270, 1],
    ["obj_grid2", 5581.5, 4605.5, 270, 1],
    ["obj_grid2", 6435.5, 4605.5, 270, 1],
    ["obj_grid1", 9058.5, 4300.5, 0, 19],
    ["obj_grid1", 10949.5, 4300.5, 0, 3],
    ["obj_grid1", 10278.5, 4361.5, 0, 10],
    ["obj_grid1", 11193.5, 4422.5, 0, 6],
    ["obj_grid1", 14731.5, 4422.5, 0, 23],
    ["obj_grid1", 24552.5, 4422.5, 0, 13],
    ["obj_grid1", 6740.5, 4544.5, 0, 12],
    ["obj_grid1", 5215.5, 4605.5, 0, 6],
    ["obj_grid1", 5886.5, 4605.5, 0, 9],
    ["obj_grid1", 14731.5, 3934.5, 90, 1],
    ["obj_grid1", 14731.5, 3995.5, 90, 1],
    ["obj_grid1", 14731.5, 4056.5, 90, 1],
    ["obj_grid1", 24491.5, 4070.5, 90, 1],
    ["obj_grid1", 14731.5, 4117.5, 90, 1],
    ["obj_grid1", 24491.5, 4131.5, 90, 1],
    ["obj_grid1", 9058.5, 4361.5, 90, 1],
    ["obj_grid1", 9058.5, 4422.5, 90, 1],
    ["obj_grid1", 9058.5, 4483.5, 90, 1],
    ["obj_grid1", 14731.5, 4483.5, 90, 1],
    ["obj_grid1", 24491.5, 4483.5, 90, 1],
    ["obj_grid1", 9058.5, 4544.5, 90, 1],
    ["obj_grid1", 14731.5, 4544.5, 90, 1],
    ["obj_grid1", 24491.5, 4544.5, 90, 1],
    ["obj_grid1", 6679.5, 4605.5, 90, 1],
    ["obj_grid1", 9058.5, 4605.5, 90, 1],
    ["obj_grid1", 14731.5, 4605.5, 90, 1],
    ["obj_grid1", 24491.5, 4605.5, 90, 1],
    ["obj_grid1", 14792.5, 4178.5, 180, 4],
    ["obj_grid1", 15890.5, 4178.5, 180, 4],
    ["obj_grid1", 24552.5, 4192.5, 180, 13],
    ["obj_grid1", 15097.5, 4239.5, 180, 12],
    ["obj_grid1", 16134.5, 3934.5, 270, 1],
    ["obj_grid1", 16134.5, 3995.5, 270, 1],
    ["obj_grid1", 16134.5, 4056.5, 270, 1],
    ["obj_grid1", 25345.5, 4070.5, 270, 1],
    ["obj_grid1", 16134.5, 4117.5, 270, 1],
    ["obj_grid1", 25345.5, 4131.5, 270, 1],
    ["obj_grid1", 11132.5, 4361.5, 270, 1],
    ["obj_grid1", 11498.5, 4483.5, 270, 1],
    ["obj_grid1", 16134.5, 4483.5, 270, 1],
    ["obj_grid1", 11498.5, 4544.5, 270, 1],
    ["obj_grid1", 16134.5, 4544.5, 270, 1],
    ["obj_grid1", 7472.5, 4605.5, 270, 1],
    ["obj_grid1", 11498.5, 4605.5, 270, 1],
    ["obj_grid1", 16134.5, 4605.5, 270, 1],
    ["obj_grid1", 16195.5, 4605.5, 0, 136],
    ["obj_grid1", 16195.5, 4010.5, 0, 137],
    ["obj_grid4", 14792.5, 3934.5, 0, 22],
    ["obj_grid4", 14792.5, 3995.5, 0, 22],
    ["obj_grid4", 14792.5, 4056.5, 0, 22],
    ["obj_grid4", 24552.5, 4070.5, 0, 13],
    ["obj_grid4", 14792.5, 4117.5, 0, 22],
    ["obj_grid4", 24552.5, 4131.5, 0, 13],
    ["obj_grid4", 15097.5, 4178.5, 0, 12],
    ["obj_grid4", 9119.5, 4361.5, 0, 18],
    ["obj_grid4", 10949.5, 4361.5, 0, 3],
    ["obj_grid4", 9119.5, 4422.5, 0, 33],
    ["obj_grid4", 9119.5, 4483.5, 0, 39],
    ["obj_grid4", 14792.5, 4483.5, 0, 22],
    ["obj_grid4", 24552.5, 4483.5, 0, 13],
    ["obj_grid4", 9119.5, 4544.5, 0, 39],
    ["obj_grid4", 14792.5, 4544.5, 0, 22],
    ["obj_grid4", 24552.5, 4544.5, 0, 14],
    ["obj_grid4", 6740.5, 4605.5, 0, 12],
    ["obj_grid4", 9119.5, 4605.5, 0, 39],
    ["obj_grid4", 14792.5, 4605.5, 0, 22],
    ["obj_grid4", 24552.5, 4605.5, 0, 14],
    ["obj_regularPlatform1", 14426.5, 4148, 0, 1],
    ["obj_regularPlatform1", 9363.5, 4178.5, 0, 2],
    ["obj_regularPlatform1", 9851.5, 4178.5, 0, 2],
    ["obj_regularPlatform1", 10461.5, 4209, 0, 4],
    ["obj_regularPlatform1", 8692.5, 4239.5, 0, 1],
    ["obj_regularPlatform1", 14182.5, 4239.5, 0, 1],
    ["obj_regularPlatform1", 8448.5, 4300.5, 0, 1],
    ["obj_regularPlatform1", 13938.5, 4300.5, 0, 1],
    ["obj_regularPlatform1", 8204.5, 4361.5, 0, 1],
    ["obj_regularPlatform1", 13694.5, 4361.5, 0, 1],
    ["obj_regularPlatform1", 7960.5, 4422.5, 0, 1],
    ["obj_regularPlatform1", 11925.5, 4422.5, 0, 4],
    ["obj_regularPlatform1", 13450.5, 4422.5, 0, 1],
    ["obj_regularPlatform1", 7716.5, 4483.5, 0, 1],
    ["obj_regularPlatform1", 12230.5, 4483.5, 0, 7],
    ["obj_regularPlatform1", 13206.5, 4483.5, 0, 1],
    ["obj_regularPlatform1", 12718.5, 4544.5, 0, 5],
    ["obj_grid5", 22783.5, 4422.5, 0, 1],
    ["obj_grid5", 20709.5, 4483.5, 0, 1],
    ["obj_grid5", 22417.5, 4483.5, 0, 1],
    ["obj_grid5", 19062.5, 4544.5, 0, 1],
    ["obj_grid5", 19977.5, 4544.5, 0, 1],
    ["obj_grid5", 22051.5, 4544.5, 0, 1],
    ["obj_grid5", 8936.5, 4300.5, 90, 1],
    ["obj_grid5", 14304.5, 4422.5, 90, 1],
    ["obj_grid5", 19062.5, 4071, 180, 1],
    ["obj_grid5", 19977.5, 4071, 180, 1],
    ["obj_grid5", 21502.5, 4131.5, 180, 1],
    ["obj_grid5", 18269.5, 4192.5, 180, 1],
    ["obj_grid5", 23637.5, 4253.5, 180, 1],
    ["obj_grid5", 11742.5, 4422.5, 270, 1],
    ["obj_grid3", 10888.5, 4361.5, 0, 1],
    ["obj_grid3", 15036.5, 4178.5, 90, 1],
    ["obj_grid3", 15829.5, 4178.5, 180, 1],
    ["obj_grid3", 10217.5, 4361.5, 270, 1],
    ["obj_grid3", 11132.5, 4422.5, 270, 1],
    ["obj_grid3", 25345.5, 4483.5, 270, 1],
];
const HAZARDS = [
    ["obj_spike1", 945.5, 4605.5, 180],
    ["obj_spike2", 1860.5, 4605.5, 180],
    ["obj_spike1", 1921.5, 4605.5, 180],
    ["obj_spike1", 2836.5, 4605.5, 180],
    ["obj_spike1", 2897.5, 4605.5, 180],
    ["obj_hspikes", 3019.5, 4605.5, 180],
    ["obj_hspikes", 3080.5, 4605.5, 180],
    ["obj_hspikes", 3141.5, 4605.5, 180],
    ["obj_hspikes", 3263.5, 4605.5, 180],
    ["obj_hspikes", 3324.5, 4605.5, 180],
    ["obj_hspikes", 3385.5, 4605.5, 180],
    ["obj_spike1", 4727.5, 4605.5, 180],
    ["obj_spike1", 4788.5, 4605.5, 180],
    ["obj_hspikes", 5642.5, 4605.5, 180],
    ["obj_hspikes", 5703.5, 4605.5, 180],
    ["obj_hspikes", 5764.5, 4605.5, 180],
    ["obj_spike1", 6130.5, 4544.5, 180],
    ["obj_hspikes", 6618.5, 4605.5, 180],
    ["obj_hspikes", 6557.5, 4605.5, 180],
    ["obj_hspikes", 6496.5, 4605.5, 180],
    ["obj_spike1", 7106.5, 4483.5, 180],
    ["obj_hspikes", 8753.5, 4605.5, 180],
    ["obj_hspikes", 8814.5, 4605.5, 180],
    ["obj_hspikes", 8875.5, 4605.5, 180],
    ["obj_hspikes", 7533.5, 4605.5, 180],
    ["obj_hspikes", 7594.5, 4605.5, 180],
    ["obj_hspikes", 7655.5, 4605.5, 180],
    ["obj_hspikes", 7716.5, 4605.5, 180],
    ["obj_hspikes", 7777.5, 4605.5, 180],
    ["obj_hspikes", 7838.5, 4605.5, 180],
    ["obj_hspikes", 7899.5, 4605.5, 180],
    ["obj_hspikes", 7960.5, 4605.5, 180],
    ["obj_hspikes", 8021.5, 4605.5, 180],
    ["obj_hspikes", 8082.5, 4605.5, 180],
    ["obj_hspikes", 8143.5, 4605.5, 180],
    ["obj_hspikes", 8204.5, 4605.5, 180],
    ["obj_hspikes", 8265.5, 4605.5, 180],
    ["obj_hspikes", 8326.5, 4605.5, 180],
    ["obj_hspikes", 8387.5, 4605.5, 180],
    ["obj_hspikes", 8448.5, 4605.5, 180],
    ["obj_hspikes", 8509.5, 4605.5, 180],
    ["obj_hspikes", 8570.5, 4605.5, 180],
    ["obj_hspikes", 8631.5, 4605.5, 180],
    ["obj_hspikes", 8692.5, 4605.5, 180],
    ["obj_hspikes", 8936.5, 4605.5, 180],
    ["obj_hspikes", 8997.5, 4605.5, 180],
    ["obj_spike1", 9302.5, 4239.5, 180],
    ["obj_spike1", 9363.5, 4239.5, 180],
    ["obj_spike1", 9424.5, 4239.5, 180],
    ["obj_spike1", 9485.5, 4239.5, 180],
    ["obj_spike1", 9790.5, 4239.5, 180],
    ["obj_spike1", 9851.5, 4239.5, 180],
    ["obj_spike1", 9912.5, 4239.5, 180],
    ["obj_spike1", 9973.5, 4239.5, 180],
    ["obj_spike1", 10461.5, 4166, 180],
    ["obj_spike1", 10522.5, 4166, 180],
    ["obj_spike1", 10583.5, 4166, 180],
    ["obj_spike1", 10644.5, 4166, 180],
    ["obj_spike1", 11193.5, 4361.5, 180],
    ["obj_spike1", 11132.5, 4239.5, 180],
    ["obj_spike1", 12108.5, 4377.5, 180],
    ["obj_spike1", 12596.5, 4438.5, 180],
    ["obj_hspikes", 11559.5, 4605.5, 180],
    ["obj_hspikes", 11620.5, 4605.5, 180],
    ["obj_hspikes", 11681.5, 4605.5, 180],
    ["obj_hspikes", 11742.5, 4605.5, 180],
    ["obj_hspikes", 11803.5, 4605.5, 180],
    ["obj_hspikes", 11864.5, 4605.5, 180],
    ["obj_hspikes", 11925.5, 4605.5, 180],
    ["obj_hspikes", 11986.5, 4605.5, 180],
    ["obj_hspikes", 12047.5, 4605.5, 180],
    ["obj_hspikes", 12108.5, 4605.5, 180],
    ["obj_hspikes", 12169.5, 4605.5, 180],
    ["obj_hspikes", 12230.5, 4605.5, 180],
    ["obj_hspikes", 12291.5, 4605.5, 180],
    ["obj_hspikes", 12352.5, 4605.5, 180],
    ["obj_hspikes", 12413.5, 4605.5, 180],
    ["obj_hspikes", 12474.5, 4605.5, 180],
    ["obj_hspikes", 12535.5, 4605.5, 180],
    ["obj_hspikes", 12596.5, 4605.5, 180],
    ["obj_hspikes", 12657.5, 4605.5, 180],
    ["obj_hspikes", 12718.5, 4605.5, 180],
    ["obj_hspikes", 12779.5, 4605.5, 180],
    ["obj_hspikes", 12840.5, 4605.5, 180],
    ["obj_hspikes", 12901.5, 4605.5, 180],
    ["obj_hspikes", 12962.5, 4605.5, 180],
    ["obj_hspikes", 13023.5, 4605.5, 180],
    ["obj_hspikes", 13084.5, 4605.5, 180],
    ["obj_hspikes", 13145.5, 4605.5, 180],
    ["obj_spike1", 14426.5, 4103.5, 180],
    ["obj_hspikes", 13206.5, 4605.5, 180],
    ["obj_hspikes", 13267.5, 4605.5, 180],
    ["obj_hspikes", 13328.5, 4605.5, 180],
    ["obj_hspikes", 13389.5, 4605.5, 180],
    ["obj_hspikes", 13450.5, 4605.5, 180],
    ["obj_hspikes", 13511.5, 4605.5, 180],
    ["obj_hspikes", 13572.5, 4605.5, 180],
    ["obj_hspikes", 13633.5, 4605.5, 180],
    ["obj_hspikes", 13694.5, 4605.5, 180],
    ["obj_hspikes", 13755.5, 4605.5, 180],
    ["obj_hspikes", 13816.5, 4605.5, 180],
    ["obj_hspikes", 13877.5, 4605.5, 180],
    ["obj_hspikes", 13938.5, 4605.5, 180],
    ["obj_hspikes", 13999.5, 4605.5, 180],
    ["obj_hspikes", 14060.5, 4605.5, 180],
    ["obj_hspikes", 14121.5, 4605.5, 180],
    ["obj_hspikes", 14182.5, 4605.5, 180],
    ["obj_hspikes", 14243.5, 4605.5, 180],
    ["obj_hspikes", 14304.5, 4605.5, 180],
    ["obj_hspikes", 14365.5, 4605.5, 180],
    ["obj_hspikes", 14426.5, 4605.5, 180],
    ["obj_hspikes", 14487.5, 4605.5, 180],
    ["obj_hspikes", 14548.5, 4605.5, 180],
    ["obj_hspikes", 14609.5, 4605.5, 180],
    ["obj_hspikes", 14670.5, 4605.5, 180],
    ["obj_spike1", 19123.5, 4544.5, 180],
    ["obj_spike1", 19184.5, 4544.5, 180],
    ["obj_spike1", 19245.5, 4544.5, 180],
    ["obj_spike1", 19306.5, 4544.5, 180],
    ["obj_spike1", 19367.5, 4544.5, 180],
    ["obj_spike1", 19428.5, 4544.5, 180],
    ["obj_spike1", 19489.5, 4544.5, 180],
    ["obj_spike1", 19550.5, 4544.5, 180],
    ["obj_spike1", 19611.5, 4544.5, 180],
    ["obj_spike1", 19672.5, 4544.5, 180],
    ["obj_spike1", 19733.5, 4544.5, 180],
    ["obj_spike1", 19794.5, 4544.5, 180],
    ["obj_spike1", 19855.5, 4544.5, 180],
    ["obj_spike1", 19916.5, 4544.5, 180],
    ["obj_spike1", 19123.5, 4071, 0],
    ["obj_spike1", 19184.5, 4071, 0],
    ["obj_spike1", 19245.5, 4071, 0],
    ["obj_spike1", 19306.5, 4071, 0],
    ["obj_spike1", 19367.5, 4071, 0],
    ["obj_spike1", 19428.5, 4071, 0],
    ["obj_spike1", 19489.5, 4071, 0],
    ["obj_spike1", 19550.5, 4071, 0],
    ["obj_spike1", 19611.5, 4071, 0],
    ["obj_spike1", 19672.5, 4071, 0],
    ["obj_spike1", 19733.5, 4071, 0],
    ["obj_spike1", 19794.5, 4071, 0],
    ["obj_spike1", 19855.5, 4071, 0],
    ["obj_spike1", 19916.5, 4071, 0],
    ["obj_spike1", 20770.5, 4544.5, 180],
    ["obj_spike1", 20831.5, 4544.5, 180],
    ["obj_spike1", 20892.5, 4544.5, 180],
    ["obj_spike1", 20953.5, 4544.5, 180],
    ["obj_spike1", 21563.5, 4071, 0],
    ["obj_spike1", 21624.5, 4071, 0],
    ["obj_spike1", 21685.5, 4071, 0],
    ["obj_spike1", 21746.5, 4071, 0],
    ["obj_spike1", 22356.5, 4544.5, 180],
    ["obj_spike1", 22295.5, 4544.5, 180],
    ["obj_spike1", 22234.5, 4544.5, 180],
    ["obj_spike1", 22173.5, 4544.5, 180],
    ["obj_spike1", 22112.5, 4544.5, 180],
    ["obj_spike1", 22478.5, 4544.5, 180],
    ["obj_spike1", 22539.5, 4544.5, 180],
    ["obj_spike1", 22600.5, 4544.5, 180],
    ["obj_spike1", 22661.5, 4544.5, 180],
    ["obj_spike1", 22722.5, 4544.5, 180],
    ["obj_spike1", 23271.5, 4070.5, 0],
    ["obj_spike1", 23332.5, 4070.5, 0],
    ["obj_spike1", 23393.5, 4070.5, 0],
    ["obj_spike1", 23454.5, 4070.5, 0],
    ["obj_spike1", 23515.5, 4070.5, 0],
    ["obj_spike1", 23576.5, 4070.5, 0],
    ["obj_spike1", 23698.5, 4070.5, 0],
    ["obj_spike1", 23759.5, 4070.5, 0],
    ["obj_spike1", 23820.5, 4070.5, 0],
    ["obj_spike1", 23881.5, 4070.5, 0],
    ["obj_spike1", 23942.5, 4070.5, 0],
    ["obj_spike1", 24003.5, 4070.5, 0],
    ["obj_spike1", 24064.5, 4070.5, 0],
    ["obj_spike1", 24125.5, 4070.5, 0],
    ["obj_spike1", 24186.5, 4070.5, 0],
    ["obj_spike1", 24247.5, 4070.5, 0],
    ["obj_spike1", 24308.5, 4070.5, 0],
    ["obj_spike1", 24369.5, 4070.5, 0],
    ["obj_spike1", 24430.5, 4070.5, 0],
];
const PORTALS = [
    ["obj_ship_portal", 16134.5, 4300.5, 0],
    ["obj_cube_portal", 25345.5, 4306.5, 0],
];

const TILE_INFO = {
    obj_wall: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 0, 60, 60], color: 0x95d8ff },
    obj_grid1: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 0, 60, 60], color: 0x6fd1ff },
    obj_grid2: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 0, 60, 60], color: 0x77b5ff },
    obj_grid3: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 0, 60, 60], color: 0x5fa4f5 },
    obj_grid4: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 0, 60, 60], color: 0x55a0ff },
    obj_grid5: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 0, 60, 60], color: 0x3d83ff },
    obj_grid6: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 0, 60, 60], color: 0x85dfff },
    obj_regularPlatform1: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 13.5, 60, 40.5], color: 0xb1e7ff },
    obj_spike1: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [9, 14, 51, 43] },
    obj_spike2: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 33, 60, 60] },
    obj_hspikes: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 30, 60, 60] },
    obj_ship_portal: { width: 68, height: 169, xorig: 34, yorig: 84 },
    obj_cube_portal: { width: 68, height: 169, xorig: 34, yorig: 84 },
};

const FORM_INFO = {
    cube: { width: 61, height: 61, xorig: 30, yorig: 30, bbox: [0, 0, 59, 59], key: "cubeTexture" },
    ship: { width: 96, height: 86, xorig: 48, yorig: 58, bbox: [10, 15, 85, 80], key: "shipTexture" },
    ball: { width: 80, height: 80, xorig: 40, yorig: 40, bbox: [10, 10, 70, 70], key: "ballTexture" },
    ufo: { width: 96, height: 85, xorig: 48, yorig: 44, bbox: [10, 17, 85, 77], key: "ufoTexture" },
    wave: { width: 60, height: 60, xorig: 30, yorig: 30, bbox: [0, 7, 58, 53], key: "waveTexture" },
    robot: { width: 55, height: 60, xorig: 10, yorig: 20, bbox: [3, 3, 50, 59], key: "robotTexture" },
    spider: { width: 65, height: 44, xorig: 32, yorig: 22, bbox: [0, 0, 64, 43], key: "spiderTexture" },
};

let game;
let camera;

let enableDebugVisuals = false;

let levelRoot = null;
let playerVisual = null;
let playerMaterial = null;
let spikeMaterial = null;
let portalMaterials = {};
let runtimeMeshes = [];
let loadedTextures = [];
let solids = [];
let hazards = [];
let portals = [];

// Death VFX pool — pre-allocated so onDeath() never allocates at runtime.
// 24 small cube meshes burst out radially, age out over ~0.6s, then return
// to hidden. Cube's form color tints the particles for feel.
const DEATH_PARTICLE_COUNT = 24;
const DEATH_PARTICLE_LIFE = 0.6;     // seconds
const DEATH_PARTICLE_SPEED = 12;     // world units/sec peak
let deathParticles = [];             // [{ mesh, vx, vy, life }]
let deathParticleGeo = null;
let deathParticleMat = null;

// Camera shake state (decayed linearly each tick).
let cameraShakeTime = 0;
let cameraShakeMag = 0;
let floorRect = null;
let accumulator = 0;
let prevJumpHeld = false;
let attempt = 1;
let status = "playing";
let retryTimer = 0;
let jumpRestartLatch = false;
let viewX = 0;
let viewY = 4076;
let audioController = null;
let musicClipId = null;
// Browser autoplay policy requires a user gesture before any audio can
// start. We defer the music kickoff until the player's first jump press
// and guard every music playAudioClip call behind this flag.
let audioUnlocked = false;
let pendingMusicStart = false;
let deathClipId = null;

let pxA = 0;
let pyA = 0;
let pxB = 0;
let pyB = 0;
let pxC = 0;
let pyC = 0;
let sampleX = 0;
let sampleY = 0;

const state = {
    form: "cube",
    x: 0,
    y: 0,
    vsp: 0,
    hsp: 0,
    gravdir: 1,
    grav: 1.5,
    maxVsp: 25,
    maxFallVsp: 15,
    yscroll: true,
    ylimit: 0,
    mini: false,
    angle: 0,
    spdBoost: LEVEL_HEADER.levelspeed,
    robotHoldFrames: 0,
};

const pxToWorldX = (px) => {
    return px * this.getAttribute("worldScale");
}

const pxToWorldY = (py) => {
    return (this.getAttribute("floorTop") - py) * this.getAttribute("worldScale");
}

function normalizeAngle(angle) {
    let v = angle % 360;
    if (v < 0) v += 360;
    return v;
}

function rotateLocal(x, y, angle) {
    let a = normalizeAngle(angle);
    if (a === 90) return { x: -y, y: x };
    if (a === 180) return { x: -x, y: -y };
    if (a === 270) return { x: y, y: -x };
    return { x: x, y: y };
}

function inverseRotate(px, py, cx, cy, angle) {
    let lx = px - cx;
    let ly = py - cy;
    let a = normalizeAngle(angle);
    if (a === 90) {
        sampleX = ly;
        sampleY = -lx;
        return;
    }
    if (a === 180) {
        sampleX = -lx;
        sampleY = -ly;
        return;
    }
    if (a === 270) {
        sampleX = -ly;
        sampleY = lx;
        return;
    }
    sampleX = lx;
    sampleY = ly;
}

function getFormScale() {
    return state.mini ? 0.5 : 1;
}

function getJumpScale() {
    return state.mini ? 0.75 : 1;
}

function addRuntimeMesh(mesh, parent) {
    mesh.userData.isRuntimeOnly = true;
    parent.add(mesh);
    runtimeMeshes.push(mesh);
}

function clearRuntimeMeshes() {
    for (let i = 0; i < runtimeMeshes.length; i += 1) {
        let mesh = runtimeMeshes[i];
        if (mesh.parent) mesh.parent.remove(mesh);
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material && mesh.material.dispose) mesh.material.dispose();
    }
    runtimeMeshes = [];
    if (levelRoot && levelRoot.parent) levelRoot.parent.remove(levelRoot);
    levelRoot = null;
    playerVisual = null;
    playerMaterial = null;
    spikeMaterial = null;
    portalMaterials = {};
}

function clearTextures() {
    for (let i = 0; i < loadedTextures.length; i += 1) {
        loadedTextures[i].dispose();
    }
    loadedTextures = [];
}

const storeHud = () => {
    if (!this.erth || !this.erth.store) return;
    this.erth.store.set("geodash_attempt", attempt);
    this.erth.store.set("geodash_status", status);
    let ratio = Math.max(
        0,
        Math.min(1, (state.x - this.getAttribute("startX")) / (this.getAttribute("roomWidth") - this.getAttribute("startX"))),
    );
    this.erth.store.set("geodash_progress", String(Math.floor(ratio * 100)) + "%");
}

const resetRun = () => {
    state.form = "cube";
    state.x = this.getAttribute("startX");
    state.y = this.getAttribute("startY");
    state.vsp = 0;
    state.hsp = this.getAttribute("baseSpeedPx") * LEVEL_HEADER.levelspeed;
    state.gravdir = 1;
    state.grav = 1.5;
    state.maxVsp = 25;
    state.maxFallVsp = 15;
    state.yscroll = true;
    state.ylimit = this.getAttribute("startY");
    state.mini = false;
    state.angle = 0;
    state.spdBoost = LEVEL_HEADER.levelspeed;
    state.robotHoldFrames = 0;
    status = "playing";
    retryTimer = 0;
    jumpRestartLatch = false;
    if (audioController && deathClipId) {
        audioController.stopAudioClip(deathClipId);
    }
    if (audioController && musicClipId) {
        audioController.stopAudioClip(musicClipId);
        audioController.setAudioClipProperties(musicClipId, {
            positional: false,
            loop: true,
            volume: Number(this.getAttribute("musicVolume")),
        });
        if (audioUnlocked) {
            audioController.playAudioClip(musicClipId);
        } else {
            // First run: wait for the player's first jump before starting
            // the music. Satisfies browser autoplay policy.
            pendingMusicStart = true;
        }
    }
    updatePlayerVisual.call(this);
    storeHud.call(this);
}

// Called once from the main update loop on the first jump press.
function unlockAudioOnGesture() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    if (pendingMusicStart && audioController && musicClipId) {
        audioController.playAudioClip(musicClipId);
        pendingMusicStart = false;
    }
}

// --- Death VFX: particle burst + camera shake ---
// Builds 24 reusable cube meshes on first call; on each death activates
// them all at the player's world position with random outward velocities.
function ensureDeathParticles() {
    if (deathParticles.length > 0 || !levelRoot) return;
    deathParticleGeo = new THREE.BoxGeometry(0.1, 0.1, 0.1);
    deathParticleMat = new THREE.MeshBasicNodeMaterial({
        color: 0x3fa7ff,   // cube-form cyan — visually matches the cube tint
        transparent: true,
    });
    deathParticleMat.opacityNode = null;   // per-particle opacity baked via life
    for (let i = 0; i < DEATH_PARTICLE_COUNT; i++) {
        const m = new THREE.Mesh(deathParticleGeo, deathParticleMat);
        m.userData.isRuntimeOnly = true;
        m.visible = false;
        levelRoot.add(m);
        deathParticles.push({ mesh: m, vx: 0, vy: 0, life: 0 });
    }
}

function spawnDeathBurst() {
    if (!playerVisual) return;
    ensureDeathParticles();
    const originX = playerVisual.position.x;
    const originY = playerVisual.position.y;
    for (let i = 0; i < deathParticles.length; i++) {
        const p = deathParticles[i];
        const angle = (Math.PI * 2 * i) / DEATH_PARTICLE_COUNT
            + (Math.random() - 0.5) * 0.3;
        const speed = DEATH_PARTICLE_SPEED * (0.6 + Math.random() * 0.8);
        p.vx = Math.cos(angle) * speed;
        p.vy = Math.sin(angle) * speed;
        p.life = DEATH_PARTICLE_LIFE;
        p.mesh.position.set(originX, originY, 0);
        p.mesh.scale.set(1, 1, 1);
        p.mesh.visible = true;
    }
    // Kick camera shake — magnitude scales down over the death-freeze window.
    cameraShakeMag = 0.8;
    cameraShakeTime = 0.35;
}

function updateDeathParticles(dt) {
    if (deathParticles.length === 0) return;
    for (let i = 0; i < deathParticles.length; i++) {
        const p = deathParticles[i];
        if (p.life <= 0) continue;
        p.life -= dt;
        if (p.life <= 0) {
            p.mesh.visible = false;
            continue;
        }
        p.mesh.position.x += p.vx * dt;
        p.mesh.position.y += p.vy * dt;
        // Gravity tug to make the burst feel weighted.
        p.vy -= 18 * dt;
        // Shrink with life remaining (0..1) for a gentle fade.
        const t = p.life / DEATH_PARTICLE_LIFE;
        const s = 0.2 + t * 0.8;
        p.mesh.scale.set(s, s, s);
    }
}

const onDeath = () => {
    if (status !== "playing") return;
    status = "dead";
    retryTimer = this.getAttribute("retryDelay");
    if (audioController && musicClipId) {
        audioController.stopAudioClip(musicClipId);
    }
    if (audioController && deathClipId) {
        audioController.stopAudioClip(deathClipId);
        audioController.setAudioClipProperties(deathClipId, {
            positional: false,
            loop: false,
            volume: Number(this.getAttribute("sfxVolume")),
        });
        audioController.playAudioClip(deathClipId);
    }
    spawnDeathBurst();
    storeHud.call(this);
}

function onWin() {
    if (status !== "playing") return;
    status = "win";
    jumpRestartLatch = true;
    if (audioController && musicClipId) {
        audioController.stopAudioClip(musicClipId);
    }
    storeHud.call(this);
}

function updateFormValues() {
    if (state.form === "cube") {
        state.grav = 1.5;
        state.maxVsp = 25;
        state.maxFallVsp = 15;
        state.yscroll = true;
        return;
    }
    if (state.form === "ship") {
        state.grav = state.mini ? 0.7 : 0.6;
        state.maxVsp = 40;
        state.maxFallVsp = 15;
        state.yscroll = false;
        return;
    }
}

function setForm(nextForm) {
    state.form = nextForm;
    updateFormValues();
    state.ylimit = state.y;
    updatePlayerVisual.call(this);
}

function getPlayerBoundsAt(px, py) {
    let form = FORM_INFO[state.form] || FORM_INFO.cube;
    let scale = getFormScale();

    let shrink = 3;

    let left = px + (form.bbox[0] - form.xorig + shrink) * scale;
    let top = py + (form.bbox[1] - form.yorig + shrink) * scale;
    let right = px + (form.bbox[2] - form.xorig - shrink) * scale;
    let bottom = py + (form.bbox[3] - form.yorig - shrink) * scale;
    return { left: left, top: top, right: right, bottom: bottom };
}

function rectsOverlap(a, b) {
    return a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
}

function rectsOverlapX(a, b) {
    const overlapX = Math.min(a.right, b.right) - Math.max(a.left, b.left)
    const isOverlap =
        overlapX > 4 &&
        a.top >= b.top &&
        a.top < b.bottom;
    return isOverlap;
}

function overlapsSolidsSide(px, py) {
    let box = getPlayerBoundsAt(px, py);

    for (let i = 0; i < solids.length; i += 1) {
        if (rectsOverlapX(box, solids[i])) {
            return true;
        }
    }
    return false;
}

function overlapsSolids(px, py) {
    let box = getPlayerBoundsAt(px, py);
    if (rectsOverlap(box, floorRect)) return true;
    for (let i = 0; i < solids.length; i += 1) {
        if (rectsOverlap(box, solids[i])) return true;
    }
    return false;
}

function pointInTriangle(px, py, ax, ay, bx, by, cx, cy) {
    let s1 = (bx - ax) * (py - ay) - (by - ay) * (px - ax);
    let s2 = (cx - bx) * (py - by) - (cy - by) * (px - bx);
    let s3 = (ax - cx) * (py - cy) - (ay - cy) * (px - cx);
    let hasNeg = s1 < 0 || s2 < 0 || s3 < 0;
    let hasPos = s1 > 0 || s2 > 0 || s3 > 0;
    return !(hasNeg && hasPos);
}

function hazardHitPoint(hazard, px, py) {
    inverseRotate(px, py, hazard.cx, hazard.cy, hazard.angle);

    if (enableDebugVisuals && arrowHelpers.length < hazards.length) {
        const coords = [{ x: pxA + hazard.cx, y: pyA + hazard.cy }, { x: pxB + hazard.cx, y: pyB + hazard.cy }, { x: pxC + hazard.cx, y: pyC + hazard.cy }];
        for (let i = 0; i < 3; i++) {
            createDebugLines(coords[i], coords[(i + 1) % 3], 0xff0000);
        }
    }

    if (hazard.type === "obj_spike1") {
        pxA = -21;
        pyA = 13;
        pxB = 0;
        pyB = -16;
        pxC = 21;
        pyC = 13;
        return pointInTriangle(sampleX, sampleY, pxA, pyA, pxB, pyB, pxC, pyC);
    }
    return sampleX >= hazard.minX && sampleX <= hazard.maxX && sampleY >= hazard.minY && sampleY <= hazard.maxY;
}

function testHazards() {
    let box = getPlayerBoundsAt(state.x, state.y);
    let cx = (box.left + box.right) * 0.5;
    let cy = (box.top + box.bottom) * 0.5;
    for (let i = 0; i < hazards.length; i += 1) {
        let hazard = hazards[i];
        if (hazardHitPoint(hazard, cx, cy)) return true;
        if (hazardHitPoint(hazard, box.left, box.bottom)) return true;
        if (hazardHitPoint(hazard, box.right, box.bottom)) return true;
        arrowHelpers.push(1);
    }
    return false;
}

function testPortals() {
    let box = getPlayerBoundsAt(state.x, state.y);
    for (let i = 0; i < portals.length; i += 1) {
        let portal = portals[i];
        if (rectsOverlap(box, portal.rect)) {
            if (portal.type === "obj_ship_portal" && state.form !== "ship") {
                setForm.call(this, "ship");
            } else if (portal.type === "obj_cube_portal" && state.form !== "cube") {
                setForm.call(this, "cube");
            }
        }
    }
}

function updatePlayerVisual() {
    if (!playerVisual) return;
    let form = FORM_INFO[state.form] || FORM_INFO.cube;
    let scale = getFormScale();
    playerVisual.position.set(pxToWorldX.call(this, state.x), pxToWorldY.call(this, state.y), 0.4);
    playerVisual.rotation.z = -THREE.MathUtils.degToRad(state.angle);
    playerVisual.scale.set(
        form.width * this.getAttribute("worldScale") * scale,
        form.height * this.getAttribute("worldScale") * scale,
        1,
    );
    if (
        playerMaterial &&
        this._formTextures &&
        this._formTextures[form.key] &&
        playerMaterial.map !== this._formTextures[form.key]
    ) {
        playerMaterial.map = this._formTextures[form.key];
        playerMaterial.needsUpdate = true;
    }
}

let sideOverlapping = false;
function stepPhysics(avoidUp) {
    state.vsp += state.grav;
    if (state.vsp > state.maxVsp) state.vsp = state.maxVsp;

    let vdir = Math.sign(state.vsp) * state.gravdir;
    if (overlapsSolids(state.x, state.y + state.vsp * state.gravdir)) {
        if (avoidUp) {
            if (state.vsp > 0) {
                while (!overlapsSolids(state.x, state.y + vdir)) state.y += vdir;
                state.vsp = 0;
            }
        } else {
            while (!overlapsSolids(state.x, state.y + vdir)) state.y += vdir;
            state.vsp = 0;
        }
    }

    // x-overlap should call onDeath()
    if (overlapsSolidsSide(state.x + state.hsp, state.y)) {
        onDeath.call(this);
        return;

        // ### Removed: (adjusts the player's y position if the next block is higher)
        // let yplus = 0;
        // for (let i = 0; i < 16; i += 1) {
        //     if (overlapsSolids(state.x + state.hsp, state.y - yplus * state.gravdir)) {
        //         yplus += vdir;
        //     }
        // }
        // if (!overlapsSolids(state.x + state.hsp, state.y - yplus * state.gravdir)) {
        //     state.y -= yplus;
        // }
    }

    state.y += state.vsp * state.gravdir;
    state.x += state.hsp;
}

let sceneHelper = undefined;
function createDebugLines(a, b, color) {
    if (enableDebugVisuals) return;
    const aX = pxToWorldX.call(this, a.x);
    const aY = pxToWorldY.call(this, a.y);

    const bX = pxToWorldX.call(this, b.x);
    const bY = pxToWorldY.call(this, b.y);

    const dir = new THREE.Vector3(bX - aX, bY - aY, 0);
    const arrow = new THREE.ArrowHelper(
        dir.clone().normalize(),
        new THREE.Vector3(aX, aY, 0.1),
        dir.length(),
        color, 0, 0
    );

    if (!sceneHelper) sceneHelper = game.sceneHelpers;
    sceneHelper.add(arrow);
    //arrow.position.set(x, y, 0);
}

const arrowHelpers = [];

const buildCollisionData = () => {
    solids = [];
    hazards = [];
    portals = [];
    floorRect = {
        left: -1000,
        right: this.getAttribute("roomWidth") + 1000,
        top: this.getAttribute("floorTop"),
        bottom: this.getAttribute("roomHeight") + 1000,
    };

    if (enableDebugVisuals) {
        const coords = [{ x: floorRect.left, y: floorRect.bottom }, { x: floorRect.left, y: floorRect.top }, { x: floorRect.right, y: floorRect.top }, { x: floorRect.right, y: floorRect.bottom }];
        for (let i = 0; i < 4; i++) {
            createDebugLines(coords[i], coords[(i + 1) % 4], "#ff8551");
        }
    }

    for (let i = 0; i < SOLID_RUNS.length; i += 1) {
        let run = SOLID_RUNS[i];
        let info = TILE_INFO[run[0]];
        for (let j = 0; j < run[4]; j += 1) {
            if (run[0] === "obj_grid4") continue; // skip obj_grid4 since these are blocks inside a group of a blocks. i.e., inaccessible
            let x = run[1] + j * 61;
            let y = run[2];
            let angle = run[3];
            let corners = [
                rotateLocal(info.bbox[0] - info.xorig, info.bbox[1] - info.yorig, angle),
                rotateLocal(info.bbox[2] - info.xorig, info.bbox[1] - info.yorig, angle),
                rotateLocal(info.bbox[2] - info.xorig, info.bbox[3] - info.yorig, angle),
                rotateLocal(info.bbox[0] - info.xorig, info.bbox[3] - info.yorig, angle),
            ];
            let minX = x + corners[0].x;
            let maxX = minX;
            let minY = y + corners[0].y;
            let maxY = minY;
            for (let k = 1; k < corners.length; k += 1) {
                let rx = x + corners[k].x;
                let ry = y + corners[k].y;
                if (rx < minX) minX = rx;
                if (rx > maxX) maxX = rx;
                if (ry < minY) minY = ry;
                if (ry > maxY) maxY = ry;
            }
            solids.push({ left: minX, right: maxX, top: minY, bottom: maxY });

            if (enableDebugVisuals) {
                const coords = [{ x: minX, y: minY }, { x: minX, y: maxY }, { x: maxX, y: maxY }, { x: maxX, y: minY }];
                for (let i = 0; i < 4; i++) {
                    let color = 0x00ffff;
                    switch (run[0]) {
                        case "obj_wall":
                            color = "#00ff00";
                            break;
                        case "obj_grid6":
                            color = "#0000ff";
                            break;
                        case "obj_grid2":
                            color = "#ff00ff";
                            break;
                        case "obj_grid1":
                            color = "#ffff00";
                            break;
                        case "obj_grid4":
                            color = "#f0f0f0";
                            break;
                        case "obj_regularPlatform1":
                            color = "#808080";
                            break;
                        case "obj_grid5":
                            color = "#9bffff";
                            break;
                        case "obj_grid3":
                            color = "#9900ff";
                            break;
                    }
                    createDebugLines(coords[i], coords[(i + 1) % 4], color);
                }

            }
        }
    }

    for (let i = 0; i < HAZARDS.length; i += 1) {
        let row = HAZARDS[i];
        let info = TILE_INFO[row[0]];

        hazards.push({
            type: row[0],
            cx: row[1],
            cy: row[2],
            angle: row[3],
            minX: info.bbox[0] - info.xorig,
            maxX: info.bbox[2] - info.xorig,
            minY: info.bbox[1] - info.yorig,
            maxY: info.bbox[3] - info.yorig,
        });
    }

    for (let i = 0; i < PORTALS.length; i += 1) {
        let row = PORTALS[i];
        let info = TILE_INFO[row[0]];
        portals.push({
            type: row[0],
            rect: {
                left: row[1] - info.xorig,
                right: row[1] - info.xorig + info.width,
                top: row[2] - info.yorig,
                bottom: row[2] - info.yorig + info.height,
            },
        });
    }
}

const buildVisuals = (preview) => {
    let parent = preview ? this.gameObject._internal.three : game.scene;
    levelRoot = new THREE.Group();
    levelRoot.userData.isRuntimeOnly = true;
    parent.add(levelRoot);

    let floorGeo = new THREE.BoxGeometry(
        this.getAttribute("roomWidth") * this.getAttribute("worldScale") + 20,
        (this.getAttribute("roomHeight") - this.getAttribute("floorTop")) * this.getAttribute("worldScale"),
        0.2,
    );
    let floorMat = new THREE.MeshStandardNodeMaterial({ color: 0x1f5ce2 });
    let floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.set(
        pxToWorldX.call(this, this.getAttribute("roomWidth") * 0.5),
        pxToWorldY.call(this, (this.getAttribute("floorTop") + this.getAttribute("roomHeight")) * 0.5),
        -0.2,
    );
    addRuntimeMesh(floorMesh, levelRoot);

    for (let i = 0; i < SOLID_RUNS.length; i += 1) {
        let run = SOLID_RUNS[i];
        let info = TILE_INFO[run[0]];
        let widthPx = 61 * run[4];
        let heightPx = info.bbox[3] - info.bbox[1] + 1;
        let geo = new THREE.BoxGeometry(
            widthPx * this.getAttribute("worldScale"),
            heightPx * this.getAttribute("worldScale"),
            0.18,
        );
        let mat = new THREE.MeshStandardNodeMaterial({ color: info.color || 0x7dc8ff });
        let mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.z = -THREE.MathUtils.degToRad(run[3]);
        mesh.position.set(pxToWorldX.call(this, run[1] + (run[4] - 1) * 30.5), pxToWorldY.call(this, run[2]), 0);
        addRuntimeMesh(mesh, levelRoot);
    }

    spikeMaterial = new THREE.MeshBasicNodeMaterial({ color: 0xffffff, transparent: true });
    for (let i = 0; i < HAZARDS.length; i += 1) {
        let row = HAZARDS[i];
        let info = TILE_INFO[row[0]];
        let geo = new THREE.PlaneGeometry(
            info.width * this.getAttribute("worldScale"),
            info.height * this.getAttribute("worldScale"),
        );
        let mesh = new THREE.Mesh(geo, spikeMaterial.clone());
        mesh.rotation.z = -THREE.MathUtils.degToRad(row[3]);
        mesh.position.set(pxToWorldX.call(this, row[1]), pxToWorldY.call(this, row[2]), 0.1);
        addRuntimeMesh(mesh, levelRoot);
    }

    for (let i = 0; i < PORTALS.length; i += 1) {
        let row = PORTALS[i];
        let info = TILE_INFO[row[0]];
        let mat = new THREE.MeshBasicNodeMaterial({ color: 0xffffff, transparent: true, opacity: 0.9 });
        let mesh = new THREE.Mesh(
            new THREE.PlaneGeometry(info.width * this.getAttribute("worldScale"), info.height * this.getAttribute("worldScale")),
            mat,
        );
        mesh.position.set(pxToWorldX.call(this, row[1]), pxToWorldY.call(this, row[2]), 0.2);
        addRuntimeMesh(mesh, levelRoot);
        portalMaterials[row[0]] = mat;
    }

    playerMaterial = new THREE.MeshBasicNodeMaterial({ color: 0xffffff, transparent: true });
    playerVisual = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), playerMaterial);
    playerVisual.userData.isRuntimeOnly = true;
    this.gameObject._internal.three.add(playerVisual);
    updatePlayerVisual.call(this);
}

async function loadImages() {
    this._formTextures = {};
    let attrKeys = [
        "cubeTexture",
        "shipTexture",
        "ballTexture",
        "ufoTexture",
        "waveTexture",
        "robotTexture",
        "spiderTexture",
        "spikeTexture",
        "shipPortalTexture",
        "cubePortalTexture",
    ];
    for (let i = 0; i < attrKeys.length; i += 1) {
        let key = attrKeys[i];
        let ref = this.attributes[key];
        if (!ref) continue;
        let tex = await this.erth.asset.image.createTexture(ref);
        tex.flipY = key === "shipTexture";
        loadedTextures.push(tex);
        if (
            FORM_INFO.cube.key === key ||
            FORM_INFO.ship.key === key ||
            FORM_INFO.ball.key === key ||
            FORM_INFO.ufo.key === key ||
            FORM_INFO.wave.key === key ||
            FORM_INFO.robot.key === key ||
            FORM_INFO.spider.key === key
        ) {
            this._formTextures[key] = tex;
        }
        if (key === "spikeTexture") {
            for (let j = 0; j < runtimeMeshes.length; j += 1) {
                let mesh = runtimeMeshes[j];
                if (
                    mesh.geometry &&
                    mesh.geometry.type === "PlaneGeometry" &&
                    mesh.material &&
                    !mesh.material.map &&
                    mesh.position.z === 0.1
                ) {
                    mesh.material.map = tex;
                    mesh.material.needsUpdate = true;
                }
            }
        }
        if (key === "shipPortalTexture" && portalMaterials.obj_ship_portal) {
            portalMaterials.obj_ship_portal.map = tex;
            portalMaterials.obj_ship_portal.needsUpdate = true;
        }
        if (key === "cubePortalTexture" && portalMaterials.obj_cube_portal) {
            portalMaterials.obj_cube_portal.map = tex;
            portalMaterials.obj_cube_portal.needsUpdate = true;
        }
    }
    updatePlayerVisual.call(this);
}

// --- Background decoration — parsed from full source .gdl at runtime ---
// The embedded LEVEL_OBJECTS is a pre-filtered collision-critical subset
// (~321 objects). This restores visual density by parsing the full 863
// objects from the imported .gdl file asset and rendering everything as
// non-collider colored quads behind the collision layer.
let bgGroup = null;
let bgGeo = null;                 // shared plane geometry
const bgMaterials = new Map();   // color key -> MeshBasicNodeMaterial
const BG_TYPE_COLORS = {
    "obj_grid1": 0x0a1030,   // darkest background grid
    "obj_grid2": 0x10184a,
    "obj_grid3": 0x16205c,
    "obj_grid4": 0x1c2868,
    "obj_grid5": 0x1d2c77,
    "obj_grid6": 0x223380,
    "obj_wall": 0x2a408c,
    "obj_regularPlatform1": 0x3858a0,
    "obj_spike1": 0x4a70ff,   // bright — visible warning
    "obj_spike2": 0x4a70ff,
    "obj_hspikes": 0x4a70ff,
    "obj_ship_portal": 0xffb030,   // portal glow
    "obj_cube_portal": 0x30d0ff,
};
const SPECIAL_OBJECTS = new Set([
    "obj_ring1", "obj_ring2", "obj_ring3", "obj_ring4",
    "obj_path1", "obj_path2", "obj_path3", "obj_path4",
    "obj_portal1", "obj_portal2",
]);

// Tokenize a raw .gdl string into [{ name, angle, xscale, yscale, group, x, y }]
// entries. Source format: one value per line, 7 lines per object, with an
// extra `reverse` line for ring/path/portal* types.
function parseGdl(text) {
    const lines = text.split(/\r?\n/).map(function (l) { return l.trim(); });
    // Skip to the first object — the header has comment lines + ~10 numeric
    // config values. Heuristic: first line that looks like `obj_\w+`.
    let i = 0;
    while (i < lines.length && !/^obj_\w+$/.test(lines[i])) i++;
    const objects = [];
    while (i < lines.length) {
        const name = lines[i++];
        if (!name) continue;
        if (!/^obj_\w+$/.test(name)) break;
        const angle = Number(lines[i++]);
        const xscale = Number(lines[i++]);
        const yscale = Number(lines[i++]);
        const group = Number(lines[i++]);
        const x = Number(lines[i++]);
        const y = Number(lines[i++]);
        if (SPECIAL_OBJECTS.has(name)) i++;   // consume reverse flag
        if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
        objects.push({ name, angle, xscale, yscale, group, x, y });
    }
    return objects;
}

function getBgMaterial(colorHex) {
    if (bgMaterials.has(colorHex)) return bgMaterials.get(colorHex);
    const mat = new THREE.MeshBasicNodeMaterial({
        color: colorHex,
        transparent: true,
        depthWrite: false,
    });
    mat.opacityNode = null;
    bgMaterials.set(colorHex, mat);
    return mat;
}

const loadBgDecoration = async () => {
    const ref = this.getAttribute("levelDataFile");
    if (!ref) return;
    const fileApi = this.erth && this.erth.asset && this.erth.asset.file;
    if (!fileApi) return;
    let url;
    try { url = await fileApi.getUrl(ref); } catch { return; }
    if (!url) return;
    let text;
    try {
        const r = await fetch(url);
        if (!r || !r.ok) return;
        text = await r.text();
    } catch { return; }

    const objects = parseGdl(text);
    if (objects.length === 0) return;

    bgGroup = new THREE.Group();
    bgGroup.userData.isRuntimeOnly = true;
    bgGroup.name = "GeoDashBG";
    // Shared 60x60-source-px plane — scaled per-object below.
    bgGeo = new THREE.PlaneGeometry(60, 60);

    for (const obj of objects) {
        const color = BG_TYPE_COLORS[obj.name];
        if (color === undefined) continue;   // unknown type — skip
        const mat = getBgMaterial(color);
        const mesh = new THREE.Mesh(bgGeo, mat);
        mesh.userData.isRuntimeOnly = true;
        // Position in world space using same px→world conversion as collision
        // layer. Z = -0.5 keeps BG behind player + collision meshes.
        mesh.position.set(
            pxToWorldX.call(this, obj.x),
            pxToWorldY.call(this, obj.y),
            -0.5,
        );
        // Scale by gdl-reported xscale/yscale × worldScale to mirror source.
        const sx = (obj.xscale || 1) * this.getAttribute("worldScale");
        const sy = (obj.yscale || 1) * this.getAttribute("worldScale");
        mesh.scale.set(sx, sy, 1);
        if (obj.angle) mesh.rotation.z = -(obj.angle * Math.PI) / 180;
        bgGroup.add(mesh);
    }

    if (levelRoot) levelRoot.add(bgGroup);
}

function clearBgDecoration() {
    if (bgGroup) {
        if (bgGroup.parent) bgGroup.parent.remove(bgGroup);
        bgGroup = null;
    }
    if (bgGeo) { bgGeo.dispose(); bgGeo = null; }
    for (const [, mat] of bgMaterials) {
        try { mat.dispose(); } catch { /* noop */ }
    }
    bgMaterials.clear();
}

const loadAudio = async () => {
    audioController = game ? game.audioController : null;
    if (!audioController) return;
    if (this.getAttribute("musicTrack")) {
        let musicUrl = await this.erth.asset.audio.getUrl(this.getAttribute("musicTrack"));
        if (musicUrl) {
            musicClipId = await audioController.loadAudioClip(musicUrl);
            audioController.setAudioClipProperties(musicClipId, {
                positional: false,
                loop: true,
                volume: Number(this.getAttribute("musicVolume")),
            });
        }
    }
    if (this.getAttribute("deathSound")) {
        let deathUrl = await this.erth.asset.audio.getUrl(this.getAttribute("deathSound"));
        if (deathUrl) {
            deathClipId = await audioController.loadAudioClip(deathUrl);

            audioController.setAudioClipProperties(deathClipId, {
                positional: false,
                loop: false,
                volume: Number(this.getAttribute("sfxVolume")),
            });
        }
    }
}

const updateCamera = () => {
    if (!camera) return;
    viewX = state.x - this.getAttribute("viewWidthPx") / 3;
    if (state.yscroll) {
        let topBand = viewY + this.getAttribute("viewHeightPx") / 3;
        let bottomBand = viewY + (this.getAttribute("viewHeightPx") * 2) / 3;
        if (state.y < topBand) viewY += (state.y - this.getAttribute("viewHeightPx") / 3 - viewY) * 0.2;
        if (state.y > bottomBand) viewY += (state.y - (this.getAttribute("viewHeightPx") * 2) / 3 - viewY) * 0.2;
    } else {
        viewY += (state.ylimit - this.getAttribute("viewHeightPx") / 2 - viewY) * 0.1;
    }
    if (viewX < 0) viewX = 0;
    if (viewY + this.getAttribute("viewHeightPx") > this.getAttribute("roomHeight"))
        viewY = this.getAttribute("roomHeight") - this.getAttribute("viewHeightPx");
    let cx = pxToWorldX.call(this, viewX + this.getAttribute("viewWidthPx") * 0.5);
    let cy = pxToWorldY.call(this, viewY + this.getAttribute("viewHeightPx") * 0.5);
    // Apply death-shake offset. Magnitude decays to zero as cameraShakeTime
    // ticks down; each frame samples random offsets in both axes.
    let sx = 0, sy = 0;
    if (cameraShakeTime > 0 && cameraShakeMag > 0) {
        sx = (Math.random() - 0.5) * cameraShakeMag;
        sy = (Math.random() - 0.5) * cameraShakeMag;
    }
    camera.position.set(cx + sx, cy + sy, this.getAttribute("cameraZ"));
    camera.lookAt(cx, cy, 0);
}

const stepCube = (jumpHeld) => {
    updateFormValues();
    state.hsp = this.getAttribute("baseSpeedPx") * state.spdBoost;
    stepPhysics(true);
    let grounded = overlapsSolids(state.x, state.y + state.gravdir);
    if (jumpHeld && grounded) {
        state.vsp = -20 * getJumpScale();
    }
    if (grounded) {
        state.angle = Math.round(state.angle / 90) * 90;
    } else {
        state.angle += 8 * state.gravdir;
    }
    state.ylimit = state.y;
}

const stepShip = (jumpHeld) => {
    updateFormValues();
    state.hsp = this.getAttribute("baseSpeedPx") * state.spdBoost;
    stepPhysics(false);
    if (jumpHeld && state.vsp > -state.maxFallVsp) {
        state.vsp -= state.grav * 2.2;
    }
    if (state.vsp > state.maxFallVsp) state.vsp = state.maxFallVsp;
    state.angle = THREE.MathUtils.clamp(state.vsp * 2.4, -45, 45);
    state.ylimit = state.y;
}

const tickOnce = (jumpHeld, jumpPressed) => {
    if (status === "dead") {
        retryTimer -= this.getAttribute("fixedStep");
        if (retryTimer <= 0) {
            attempt += 1;
            resetRun.call(this);
        }
        return;
    }
    if (status === "win") {
        if (jumpPressed && jumpRestartLatch) {
            attempt = 1;
            resetRun.call(this);
        }
        return;
    }

    if (state.form === "ship") {
        stepShip.call(this, jumpHeld);
    } else {
        stepCube.call(this, jumpHeld);
    }

    testPortals.call(this);
    if (testHazards.call(this)) {
        onDeath.call(this);
        return;
    }
    if (state.x >= this.getAttribute("roomWidth") - 120) {
        onWin.call(this);
        return;
    }

    updatePlayerVisual.call(this);
    updateCamera.call(this);
    storeHud.call(this);
}

this.onEditorAdded = function (editor) {
    buildCollisionData.call(this);
    buildVisuals.call(this, true);
};

this.onEditorDispose = function () {
    clearRuntimeMeshes();
    clearTextures();
    solids = [];
    hazards = [];
    portals = [];
};

this.onEditorAttributesUpdated = function () {
    this.onEditorDispose();
    this.onEditorAdded();
};

let isPointerDown = false;
function onPointerDown(e) {
    if (e.button === 0) {
        isPointerDown = true;
    }
}

function onPointerUp(e) {
    if (e.button === 0) {
        isPointerDown = false;
    }
}

const EVENT = {
    START_GAME: "game_state:start_game",
    LOADING_DONE: "game_state:loading_done",
};
let gameStartEvent = undefined;
let isPlaying = false;

this.init = async function (_game) {
    game = _game;
    camera = game.camera;

    game.cameraControl.pause();

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("pointerup", onPointerUp);

    buildCollisionData.call(this);
    buildVisuals.call(this, false);
    loadImages.call(this).then(() => {
        loadAudio.call(this).then(() => {
            EventBus.instance.send(EVENT.LOADING_DONE);

            // Background decoration — async; does not block gameplay start.
            // Fires the fetch but doesn't await so the controller can begin
            // immediately. Decoration pops in when ready.
            loadBgDecoration.call(this).catch(function () { /* asset missing — skip */ });
            resetRun.call(this);
            updateCamera.call(this);

            enableDebugVisuals = this.getAttribute("enableDebugVisuals") ?? false;

            gameStartEvent = EventBus.instance.subscribe(EVENT.START_GAME, this._onStartGameEvent.bind(this));
        });
    });
};

this._onStartGameEvent = function (event, data) {
    isPlaying = true;
}

this.update = function (deltaTime) {
    if (!isPlaying) return;
    // let im = game.inputManager;
    // let jumpHeld = im ? im.getAction("jump") || im.getAction("primary") : false;
    let jumpHeld = isPointerDown;
    let jumpPressed = jumpHeld && !prevJumpHeld;
    prevJumpHeld = jumpHeld;

    // First jump-press of the session counts as the audio-unlock gesture.
    if (jumpPressed) unlockAudioOnGesture();

    const frameDt = Math.min(deltaTime, 0.1);
    accumulator += frameDt;
    while (accumulator >= this.getAttribute("fixedStep")) {
        tickOnce.call(this, jumpHeld, jumpPressed);
        accumulator -= this.getAttribute("fixedStep");
        jumpPressed = false;
    }

    updateDeathParticles(frameDt);
    if (cameraShakeTime > 0) {
        cameraShakeTime -= frameDt;
        if (cameraShakeTime <= 0) {
            cameraShakeTime = 0;
            cameraShakeMag = 0;
        }
    }

    updatePlayerVisual.call(this);
    updateCamera.call(this);
};

this.dispose = function () {
    if (audioController && musicClipId) {
        audioController.disposeAudioClip(musicClipId);
    }
    if (audioController && deathClipId) {
        audioController.disposeAudioClip(deathClipId);
    }

    document.removeEventListener("pointerdown", onPointerDown);
    document.removeEventListener("pointerup", onPointerUp);

    audioController = null;
    musicClipId = null;
    deathClipId = null;
    clearRuntimeMeshes();
    clearTextures();
    clearBgDecoration();
    if (playerVisual && playerVisual.parent) playerVisual.parent.remove(playerVisual);
    // Death-VFX cleanup.
    for (let i = 0; i < deathParticles.length; i++) {
        const p = deathParticles[i];
        if (p.mesh && p.mesh.parent) p.mesh.parent.remove(p.mesh);
    }
    deathParticles = [];
    if (deathParticleGeo) { deathParticleGeo.dispose(); deathParticleGeo = null; }
    if (deathParticleMat) { deathParticleMat.dispose(); deathParticleMat = null; }
    cameraShakeTime = 0;
    cameraShakeMag = 0;
    solids = [];
    hazards = [];
    portals = [];
    floorRect = null;
    accumulator = 0;
    prevJumpHeld = false;
    game = null;
    camera = null;
};