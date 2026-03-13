document.addEventListener('DOMContentLoaded', function() {
    let deleteBtn = document.getElementById('deleteBtn');
    let inputs = document.querySelectorAll('form input[type="text"]');
    let phoneRows = document.querySelectorAll('.phone-row');

    if (inputs.length) {
        
        let typingTimer;

        function lockUI() {
            phoneRows.forEach(row => {
                row.classList.add('disabled');
                row.setAttribute('onclick', 'return false;');
            });

            if (deleteBtn) {
                deleteBtn.style.display = 'none';
            }
        }

        function unlockUI() {
            phoneRows.forEach(row => {
                row.classList.remove('disabled');
                row.removeAttribute('onclick');
            });

            if (deleteBtn) {
                deleteBtn.style.display = 'inline-block';
            }
        }

        inputs.forEach(input => {
            input.addEventListener('keydown', function() {
                lockUI();
                clearTimeout(typingTimer);
            });

            input.addEventListener('blur', function() {
                clearTimeout(typingTimer);
                unlockUI();
            });
        });
    }
});

function deleteContact(id) {
    if (confirm('Удалить запись?')) {
        fetch('/Delete', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ id: id })
        })
        .then(() => window.location.href = '/')
        .catch(err => console.error(err));
    }
}