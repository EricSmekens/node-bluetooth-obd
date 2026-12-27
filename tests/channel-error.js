// Run with node tests/channel-error.js. No Bluetooth hardware required.
'use strict';
const assert = require('assert');
const EventEmitter = require('events');
const fs = require('fs');
const vm = require('vm');

class Serial extends EventEmitter {
    inquire() {
        this.emit('found', '00:00:00:00:00:00', 'adapter');
        this.emit('finished');
    }
    findSerialPortChannel(address, success, failure) {
        if (succeed) success(7);
        else failure('lookup failed');
    }
}

let succeed = false;
const logs = [];
const context = {
    module: {},
    console: { log: message => logs.push(message) },
    require: id => id === 'bluetooth-serial-port' ? { BluetoothSerialPort: Serial } : require(id)
};
vm.runInNewContext(fs.readFileSync(require.resolve('../lib/obd.js'), 'utf8'), context);
const reader = new context.module.exports();
const errors = [];
reader.connect = () => assert.fail('unexpected connection');
reader.once('error', error => errors.push(error));
reader.autoconnect('adapter');
assert.deepStrictEqual(errors, ['Error finding serialport: lookup failed']);
assert.deepStrictEqual(logs, []);
reader.autoconnect('adapter');
assert.deepStrictEqual(logs, errors);

reader.on('error', error => errors.push(error));
reader.autoconnect('unrelated');
assert.strictEqual(errors[1], 'No suitable devices found');
succeed = true;
const connections = [];
reader.connect = (address, channel) => connections.push(channel);
reader.autoconnect('ADAPTER');
assert.deepStrictEqual(connections, [7]);
assert.strictEqual(errors.length, 2);
